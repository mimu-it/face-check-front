<template>
    <div class="popover-table-select">
        <!-- 触发元素 -->
        <div ref="triggerRef"
             class="trigger-area"
             @click="handleTriggerClick"
             :class="{ 'has-selection': selectedRow }">
            <slot name="trigger" :selected-row="selectedRow">
                <!-- 默认触发元素 -->
                <el-input
                        :value="displayText"
                        :placeholder="placeholder"
                        readonly
                        :disabled="disabled"
                        :size="size">
                    <template #append>
                        <el-button
                                icon="el-icon-arrow-down"
                                :disabled="disabled"
                                @click.stop="handleToggle">
                        </el-button>
                    </template>
                </el-input>
            </slot>
        </div>

        <!-- Popover 弹窗 -->
        <el-popover
                ref="popoverRef"
                v-model="visible"
                :trigger="trigger"
                :placement="placement"
                :width="popoverWidth"
                :popper-class="popperClass"
                :disabled="disabled"
                @show="handlePopoverShow"
                @hide="handlePopoverHide">

            <!-- Popover 内容 -->
            <div class="popover-content">
                <!-- 搜索区域 -->
                <div v-if="showSearch" class="search-area">
                    <el-input
                            v-model="searchKeyword"
                            :placeholder="searchPlaceholder"
                            clearable
                            :size="size"
                            @input="handleSearch"
                            @clear="handleClearSearch">
                        <template #prefix>
                            <i class="el-icon-edit"></i>
                        </template>
                    </el-input>
                </div>

                <!-- 表格区域 -->
                <div class="table-area" :style="{ height: tableHeight }">
                    <dynamic-table-with-single-select
                            ref="tableRef"
                            :columns="tableColumns"
                            :data="filteredData"
                            :pagination="pagination"
                            :show-radio="true"
                            :show-pagination="showPagination"
                            :row-key="rowKey"
                            :initial-selected-id="selectedRowId"
                            :row-class-name="tableRowClassName"
                            @row-select="handleTableSelect"
                            @page-change="handleTablePageChange"
                            @size-change="handleTableSizeChange">

                        <!-- 插槽透传 -->
                        <template v-for="slotName in getSlotNames" #[slotName]="slotProps">
                            <slot :name="slotName" v-bind="slotProps"/>
                        </template>
                    </dynamic-table-with-single-select>
                </div>

                <!-- 操作按钮 -->
                <div class="action-area">
                    <el-button
                            size="small"
                            @click="handleClear">
                        清除
                    </el-button>
                    <el-button
                            size="small"
                            type="primary"
                            @click="handleConfirm">
                        确认
                    </el-button>
                    <el-button
                            size="small"
                            @click="handleCancel">
                        取消
                    </el-button>
                </div>
            </div>
        </el-popover>
    </div>
</template>

<script>
    import DynamicTableWithSingleSelect from './DynamicTableWithSingleSelect.vue'

    export default {
        name: 'PopoverTableSelect',
        components: {
            DynamicTableWithSingleSelect
        },
        props: {
            // 数据相关
            data: {
                type: Array,
                required: true,
                default: () => []
            },
            // 分页配置
            pagination: {
                type: Object,
                default: () => ({
                    currentPage: 1,
                    pageSize: 10,
                    total: 0
                })
            },
            // 表格列配置
            columns: {
                type: Array,
                default: () => []
            },

            // 选中的值
            value: {
                type: [String, Number, Object],
                default: null
            },

            // 行数据的唯一标识字段
            rowKey: {
                type: String,
                default: 'id'
            },

            // 显示文本的字段
            displayKey: {
                type: String,
                default: 'name'
            },

            // Popover 相关
            trigger: {
                type: String,
                default: 'click'
            },

            placement: {
                type: String,
                default: 'bottom-start'
            },

            popoverWidth: {
                type: [String, Number],
                default: '800'
            },

            popoverHeight: {
                type: [String, Number],
                default: '400'
            },

            popperClass: {
                type: String,
                default: ''
            },

            // 搜索相关
            showSearch: {
                type: Boolean,
                default: true
            },

            searchPlaceholder: {
                type: String,
                default: '请输入关键词搜索'
            },

            searchKeys: {
                type: Array,
                default: () => ['name', 'code']
            },

            // 分页相关
            showPagination: {
                type: Boolean,
                default: true
            },

            pageSize: {
                type: Number,
                default: 10
            },

            // 状态控制
            disabled: {
                type: Boolean,
                default: false
            },

            placeholder: {
                type: String,
                default: '请选择'
            },

            size: {
                type: String,
                default: 'default'
            },

            // 自定义样式
            tableRowClassName: {
                type: Function,
                default: null
            },

            // 是否在选中时立即关闭（单选模式）
            closeOnSelect: {
                type: Boolean,
                default: false
            },

            // 是否显示清除按钮
            showClearButton: {
                type: Boolean,
                default: true
            },

            // 自定义筛选函数
            filterMethod: {
                type: Function,
                default: null
            }
        },
        data() {
            return {
                visible: false,
                searchKeyword: '',
                selectedRow: null,
                selectedRowId: null,
                pendingSelectedRow: null, // 待确认的选中行
            }
        },
        computed: {
            // 表格高度
            tableHeight() {
                return typeof this.popoverHeight === 'number'
                    ? `${this.popoverHeight - 120}px`
                    : `calc(${this.popoverHeight} - 120px)`
            },

            // 显示文本
            displayText() {
                if (this.selectedRow) {
                    return this.selectedRow[this.displayKey] || String(this.selectedRow[this.rowKey])
                }
                return ''
            },

            // 表格列配置（添加默认列）
            tableColumns() {
                if (this.columns.length > 0) {
                    return this.columns
                }

                // 默认列配置
                return []
            },

            // 过滤后的数据
            filteredData() {
                if (!this.searchKeyword.trim()) {
                    return this.data
                }

                // 自定义筛选函数
                if (this.filterMethod) {
                    return this.data.filter(item => this.filterMethod(item, this.searchKeyword))
                }

                // 默认筛选逻辑
                const keyword = this.searchKeyword.toLowerCase()
                return this.data.filter(item => {
                    return this.searchKeys.some(key => {
                        const value = item[key]
                        return value && String(value).toLowerCase().includes(keyword)
                    })
                })
            },

            // 获取所有插槽名称
            getSlotNames() {
                const slots = this.$scopedSlots
                return Object.keys(slots).filter(name => name !== 'trigger')
            }
        },
        watch: {
            // 监听外部 value 变化
            value: {
                immediate: true,
                handler(newVal) {
                    if (newVal === null || newVal === undefined) {
                        this.selectedRow = null
                        this.selectedRowId = null
                    } else if (typeof newVal === 'object') {
                        this.selectedRow = newVal
                        this.selectedRowId = newVal[this.rowKey]
                    } else {
                        // 通过 ID 查找对应的行数据
                        const row = this.data.find(item => item[this.rowKey] === newVal)
                        if (row) {
                            this.selectedRow = row
                            this.selectedRowId = newVal
                        }
                    }
                }
            },

            // 监听数据变化
            data: {
                immediate: true,
                handler(newData) {
                    if(newData === null || newData === undefined) {
                        return;
                    }

                    /**
                     * 如果value先得到值，而这里后获得值，会导致
                     * this.selectedRow = null
                     * this.selectedRowId = null
                     * 这里再进行初始化
                     */
                    if(this.value != null && this.value != undefined) {
                        if(this.selectedRowId == null) {
                            this.selectedRowId = this.value;
                        }

                        if(this.selectedRow == null) {
                            const row = newData.find(item => item[this.rowKey] === this.value)
                            if (row) {
                                this.selectedRow = row;
                            }
                        }
                    }

                    // 如果选中的行不在新数据中，清空选择
                    if (this.selectedRowId) {
                        const exists = newData.some(item => item[this.rowKey] === this.selectedRowId)
                        if (!exists) {
                            this.selectedRow = null
                            this.selectedRowId = null
                            this.$emit('input', null)
                            this.$emit('change', null)
                        }
                    }
                }
            },

            // 监听搜索关键词变化
            searchKeyword() {
                this.pagination.currentPage = 1
            }
        },
        methods: {
            // ========== Popover 控制 ==========
            handleTriggerClick() {
                if (!this.disabled) {
                    this.visible = !this.visible
                }
            },

            handleToggle() {
                this.visible = !this.visible
            },

            handlePopoverShow() {
                // 保存当前的选中状态到待确认状态
                this.pendingSelectedRow = this.selectedRow
                this.$emit('popover-show')
            },

            handlePopoverHide() {
                this.searchKeyword = ''
                this.$emit('popover-hide')
            },

            // 打开 Popover
            open() {
                if (!this.disabled) {
                    this.visible = true
                }
            },

            // 关闭 Popover
            close() {
                this.visible = false
            },

            // ========== 表格事件处理 ==========
            handleTableSelect(row) {
                this.pendingSelectedRow = row

                if (this.closeOnSelect) {
                    this.handleConfirm()
                } else {
                    this.$emit('row-select', row)
                }
            },

            handleTablePageChange(page) {
                this.pagination.currentPage = page
                this.$emit('page-change', page)
            },

            handleTableSizeChange(size) {
                this.pagination.pageSize = size
                this.$emit('size-change', size)
            },

            // ========== 搜索处理 ==========
            handleSearch() {
                this.$emit('search', this.searchKeyword)
            },

            handleClearSearch() {
                this.searchKeyword = ''
                this.$emit('search-clear')
            },

            // ========== 操作按钮处理 ==========
            handleConfirm() {
                if (this.pendingSelectedRow) {
                    this.selectedRow = this.pendingSelectedRow
                    this.selectedRowId = this.pendingSelectedRow[this.rowKey]
                    console.log("this.selectedRow:", this.selectedRow);
                    console.log("this.selectedRowId:", this.selectedRowId)
                    // 触发事件
                    this.$emit('input', this.selectedRowId)
                    this.$emit('change', this.selectedRow)
                    this.$emit('confirm', this.selectedRow)
                }

                this.close()
            },

            handleCancel() {
                // 恢复之前的选中状态
                if (this.$refs.tableRef) {
                    if (this.selectedRowId) {
                        this.$refs.tableRef.selectRowById(this.selectedRowId)
                    } else {
                        this.$refs.tableRef.clearSelection()
                    }
                }

                this.close()
                this.$emit('cancel')
            },

            handleClear() {
                this.selectedRow = null
                this.selectedRowId = null
                this.pendingSelectedRow = null

                // 清空表格选择
                if (this.$refs.tableRef) {
                    this.$refs.tableRef.clearSelection()
                }

                // 触发事件
                this.$emit('input', null)
                this.$emit('change', null)
                this.$emit('clear')

                if (this.closeOnSelect) {
                    this.close()
                }
            },

            // ========== 外部调用方法 ==========
            // 设置选中值
            setSelectedValue(value) {
                if (value === null || value === undefined) {
                    this.handleClear()
                    return
                }

                if (typeof value === 'object') {
                    this.selectedRow = value
                    this.selectedRowId = value[this.rowKey]
                } else {
                    const row = this.data.find(item => item[this.rowKey] === value)
                    if (row) {
                        this.selectedRow = row
                        this.selectedRowId = value
                    }
                }

                this.$emit('input', this.selectedRowId)
                this.$emit('change', this.selectedRow)
            },

            // 获取选中值
            getSelectedValue() {
                return this.selectedRow
            },

            // 获取选中ID
            getSelectedId() {
                return this.selectedRowId
            },

            // 刷新表格
            refresh() {
                if (this.$refs.tableRef) {
                    this.$refs.tableRef.refresh()
                }
            },

            // 设置表格数据
            setTableData(data) {
                this.$emit('update:data', data)
            },

            // 聚焦到搜索框
            focusSearch() {
                if (this.showSearch && this.$refs.searchInput) {
                    this.$refs.searchInput.focus()
                }
            }
        }
    }
</script>

<style scoped>
    .popover-table-select {
        display: inline-block;
    }

    .trigger-area {
        cursor: pointer;
    }

    .trigger-area.has-selection .el-input {
        border-color: #409eff;
    }

    .popover-content {
        padding: 10px;
        box-sizing: border-box;
    }

    .search-area {
        margin-bottom: 10px;
    }

    .table-area {
        overflow: hidden;
    }

    .action-area {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid #ebeef5;
        display: flex;
        justify-content: flex-end;
        gap: 10px;
    }

    /* 自定义滚动条 */
    .table-area ::v-deep .el-table__body-wrapper {
        scrollbar-width: thin;
        scrollbar-color: #c1c1c1 #f5f5f5;
    }

    .table-area ::v-deep .el-table__body-wrapper::-webkit-scrollbar {
        width: 6px;
        height: 6px;
    }

    .table-area ::v-deep .el-table__body-wrapper::-webkit-scrollbar-track {
        background: #f5f5f5;
        border-radius: 3px;
    }

    .table-area ::v-deep .el-table__body-wrapper::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
    }

    .table-area ::v-deep .el-table__body-wrapper::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
    }
</style>