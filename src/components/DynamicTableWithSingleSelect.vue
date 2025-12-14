<template>
    <div class="dynamic-table-container">
        <!-- 表格部分 -->
        <el-table
                ref="tableRef"
                :data="tableData"
                stripe
                style="width: 100%"
                border
                highlight-current-row
                @current-change="handleCurrentChange"
                :row-key="rowKey"
                :current-row-key="currentRowKey">

            <!-- 单选列 -->
            <el-table-column
                    v-if="showRadio"
                    width="55"
                    align="center">
                <template slot-scope="scope">
                    <el-radio
                            v-model="selectedRowId"
                            :label="scope.row[rowKey]">
                        &nbsp;
                    </el-radio>
                </template>
            </el-table-column>

            <!-- 动态渲染列 -->
            <template v-for="column in visibleColumns">
                <!-- 普通列 -->
                <el-table-column
                        :key="column.prop"
                        :prop="column.prop"
                        :label="column.label"
                        :width="column.width"
                        :min-width="column.minWidth"
                        :sortable="column.sortable"
                        :formatter="column.formatter"
                        :show-overflow-tooltip="column.showTooltip !== false"
                        :align="column.align || 'left'">
                </el-table-column>
            </template>
        </el-table>

        <!-- 分页部分 -->
        <div v-if="showPagination" class="pagination-container">
            <el-pagination
                    background
                    layout="prev, pager, next, sizes, total"
                    :total="total"
                    :page-size="pageSize"
                    :current-page="currentPage"
                    :page-sizes="[5, 10, 20, 50]"
                    @size-change="handleSizeChange"
                    @current-change="handlePageChange">
            </el-pagination>
        </div>

        <!-- 选中的行信息 -->
        <div v-if="showSelectionInfo && selectedRow" class="selection-info">
            <el-card shadow="never">
                <div slot="header">
                    <span>已选择的行</span>
                    <el-button
                            v-if="selectedRow"
                            style="float: right; padding: 3px 0"
                            type="text"
                            @click="clearSelection">
                        清除选择
                    </el-button>
                </div>
                <pre>{{ selectedRowInfo }}</pre>
            </el-card>
        </div>
    </div>
</template>

<script>
    export default {
        name: 'DynamicTableWithSingleSelect',
        props: {
            // 列配置
            columns: {
                type: Array,
                default: () => []
            },
            // 表格数据
            data: {
                type: Array,
                required: true,
                default: () => []
            },
            // 分页配置
            pagination: {
                type: Object,
                default: () => ({
                    current: 1,
                    pageSize: 10,
                    total: 0
                })
            },
            // 是否显示分页
            showPagination: {
                type: Boolean,
                default: true
            },
            // 是否显示单选列
            showRadio: {
                type: Boolean,
                default: true
            },
            // 行数据的唯一标识字段
            rowKey: {
                type: String,
                default: 'id'
            },
            // 初始选中的行ID
            initialSelectedId: {
                type: [String, Number],
                default: null
            },
            // 是否显示选中行信息
            showSelectionInfo: {
                type: Boolean,
                default: false
            },
            // 高亮当前行的样式类名
            rowClassName: {
                type: Function,
                default: null
            }
        },
        data() {
            return {
                // 本地数据
                localTableData: [],
                localPagination: {
                    currentPage: 1,
                    pageSize: 10,
                    total: 0
                },
                // 单选相关
                selectedRowId: null,
                selectedRow: null,
                currentRowKey: null,
                // 默认列配置
                defaultColumns: []
            }
        },
        computed: {
            // 合并列配置
            tableColumns() {
                return this.columns.length > 0 ? this.columns : this.defaultColumns
            },

            // 过滤出可见的列
            visibleColumns() {
                return this.tableColumns.filter(col => col.visible !== false)
            },

            // 表格数据
            tableData() {
                return this.data.length > 0 ? this.data : this.localTableData
            },

            // 分页数据
            currentPage() {
                if(this.pagination == null && this.pagination == undefined) {
                    return 0;
                }
                return this.pagination.currentPage || this.localPagination.currentPage
            },
            pageSize() {
                if(this.pagination == null && this.pagination == undefined) {
                    return 0;
                }
                return this.pagination.pageSize || this.localPagination.pageSize
            },
            total() {
                if(this.pagination == null && this.pagination == undefined) {
                    return 0;
                }
                return this.pagination.total || this.localPagination.total
            },

            // 选中行的信息（格式化显示）
            selectedRowInfo() {
                if (!this.selectedRow) return '未选择任何行'

                const info = { ...this.selectedRow }
                // 移除可能存在的循环引用
                delete info._index
                delete info._rowKey

                return JSON.stringify(info, null, 2)
            }
        },
        watch: {
            // 监听初始选中ID的变化
            initialSelectedId: {
                immediate: true,
                handler(newVal) {
                    if (newVal !== null && newVal !== undefined) {
                        this.selectedRowId = newVal
                        this.selectRowById(newVal)
                    }
                }
            },

            // 监听数据变化，如果选中行不在当前数据中，清空选择
            tableData: {
                immediate: true,
                handler(newData) {
                    if (this.selectedRowId && newData.length > 0) {
                        const exists = newData.some(row => row[this.rowKey] === this.selectedRowId)
                        if (!exists) {
                            this.clearSelection()
                        } else {
                            // 确保选中行与数据同步
                            this.selectRowById(this.selectedRowId)
                        }
                    }
                }
            }
        },
        methods: {
            // ========== 单选相关方法 ==========
            // 处理表格行点击（高亮）
            handleCurrentChange(currentRow, oldRow) {
                console.log("handleCurrentChange(currentRow):", currentRow)
                if (this.showRadio) {
                    // 如果启用单选，设置选中ID
                    if (currentRow) {
                        this.selectedRowId = currentRow[this.rowKey]
                        this.selectedRow = currentRow
                        this.$emit('row-select', currentRow)
                    }
                } else {
                    // 如果不启用单选，只触发点击事件
                    if (currentRow) {
                        this.$emit('row-select', currentRow)
                    }
                }
            },

            // 根据ID选择行
            selectRowById(id) {
                const row = this.tableData.find(item => item[this.rowKey] === id)
                if (row) {
                    this.selectedRowId = id
                    this.selectedRow = row
                    this.currentRowKey = id

                    // 设置表格当前行（用于高亮）
                    this.$nextTick(() => {
                        if (this.$refs.tableRef) {
                            this.$refs.tableRef.setCurrentRow(row)
                        }
                    })

                    this.$emit('row-select', row)
                }
            },

            // 选择行
            selectRow(row) {
                this.selectRowById(row[this.rowKey])
            },

            // 清空选择
            clearSelection() {
                this.selectedRowId = null
                this.selectedRow = null
                this.currentRowKey = null

                // 清除表格高亮
                if (this.$refs.tableRef) {
                    this.$refs.tableRef.setCurrentRow()
                }

                this.$emit('selection-clear')
            },

            // 获取选中行
            getSelectedRow() {
                return this.selectedRow
            },

            // 获取选中行ID
            getSelectedRowId() {
                return this.selectedRowId
            },

            // ========== 分页相关方法 ==========

            // 处理每页条数变化
            handleSizeChange(size) {
                this.localPagination.pageSize = size
                this.$emit('size-change', size)
                this.$emit('pagination-change', this.localPagination)
            },

            // 处理页码变化
            handlePageChange(page) {
                this.localPagination.currentPage = page
                this.$emit('page-change', page)
                this.$emit('pagination-change', this.localPagination)
            },

            // ========== 操作按钮方法 ==========
            handleEdit(row) {
                this.$emit('edit', row)
            },

            handleDelete(row) {
                this.$emit('delete', row)
            },

            // ========== 公共方法 ==========
            // 刷新表格（供外部调用）
            refresh() {
                this.$emit('refresh')
            },

            // 重置选择（供外部调用）
            resetSelection() {
                this.clearSelection()
            },

            // 设置选中行（供外部调用）
            setSelectedRow(row) {
                this.selectRow(row)
            }
        }
    }
</script>

<style scoped>
    .dynamic-table-container {
        width: 100%;
    }

    .pagination-container {
        margin-top: 20px;
        display: flex;
        justify-content: flex-end;
    }

    .selection-info {
        margin-top: 20px;
    }

    .selection-info pre {
        margin: 0;
        white-space: pre-wrap;
        word-wrap: break-word;
        font-size: 12px;
        max-height: 200px;
        overflow-y: auto;
    }

    /* 选中行样式 */
    .el-table__body tr.current-row > td {
        background-color: #f0f9ff !important;
    }

    .el-table__body tr:hover > td {
        background-color: #f5f7fa !important;
    }
</style>