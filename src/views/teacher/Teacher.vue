<template>
    <div>
        <div class="page-title">教师信息管理</div>
        <el-card class="box-card" shadow="never">
            <div class="filter-bar horizontal-center-between">
                <div class="horizontal-center gap8" style="width: 300px">
                    <el-input v-model="queryParam.name" placeholder="请输入内容" size="small" clearable></el-input>
                    <el-button type="primary" size="small" @click="query()">查询</el-button>
                </div>

                <div>
                    <el-button type="success" size="small" @click="handleAdd">+新增</el-button>
                </div>
            </div>

            <el-table
                    :data="tableData"
                    stripe
                    style="width: 100%"
                    :header-cell-style="{background:'#f5f7fa'}">
                <el-table-column
                        prop="name"
                        label="教师姓名">
                </el-table-column>
                <el-table-column
                        fixed="right"
                        label="操作"
                        width="100">
                    <template slot-scope="scope">
                        <el-button @click="handleDelete(scope.row)" type="text" size="small" style="color: #f56c6c">删除
                        </el-button>
                        <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="pagination">
                <el-pagination
                        background
                        layout="prev, pager, next"
                        :total="tableTotalCount"
                        :page-size="queryParam.page_size"
                        @current-change="pageChanged">
                </el-pagination>
            </div>
        </el-card>

        <TeacherAddModDialog :visible.sync="addModDialog.visible" :config="addModDialog.config"
                            @onChange="query()" @onClose="onAddModDialogClose">
        </TeacherAddModDialog>
    </div>
</template>

<script>
    import TeacherAddModDialog from "./dialog/TeacherAddModDialog.vue";

    export default {
        name: 'Teacher',
        components: {
            TeacherAddModDialog
        },
        data() {
            return {
                queryParam: {
                    page: 1,
                    page_size: 10,
                    name: null
                },
                tableTotalCount: 0,
                tableData: [],
                addModDialog: {
                    visible: false,
                    config: {
                        data: null,
                        title: ""
                    }
                }
            };
        },
        created: function () {
            this.query();
        },
        beforeDestroy() {

        },
        destroyed() {

        },
        mounted() {

        },
        watch: {},
        computed: {},
        methods: {
            /**
             * 非阻塞，提高并发性能
             * 更好的资源利用率
             * 适合 I/O 密集型操作
             * 现代 JavaScript 的主流做法
             * @returns {Promise<void>}
             */
            async query() {
                try {
                    const data = await this.$api.teacherAPI.query(this.queryParam);
                    this.tableData = data.records;
                    this.tableTotalCount = data.total;
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },
            pageChanged(currentPage) {
                this.queryParam.page = currentPage;
                this.query();
            },
            handleAdd() {
                this.addModDialog.config.data = {};
                this.addModDialog.visible = true;
            },
            handleEdit(row) {
                this.addModDialog.config.data = {
                    id: row.id,
                    version: row.version
                };
                this.addModDialog.visible = true;
            },
            handleDelete(row) {
                this.$confirm("确定删除" + row.name, {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: 'warning'
                }).then(() => {
                    this.doDelete(row.id, row.version);
                }).catch(() => {
                });
            },
            async doDelete(id, version) {
                try {
                    const data = await this.$api.teacherAPI.del({
                        id: id,
                        version: version
                    });
                    this.query();
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },
            onAddModDialogClose() {

            }
        }
    }
</script>

<style scoped>

    .pagination {
        margin-top: 10px;
        text-align: right;
    }

    .filter-bar {
        padding: 10px 0;
    }
</style>