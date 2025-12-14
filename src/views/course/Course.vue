<template>
    <div>
        <el-card class="box-card" shadow="never">
            <el-form :inline="true" :model="queryParam" class="filter-form-inline" size="small">
                <el-form-item label="课程编码">
                    <el-input v-model="queryParam.course_code" placeholder="输入编码筛选"></el-input>
                </el-form-item>
                <el-form-item label="课程名称">
                    <el-input v-model="queryParam.course_name" placeholder="输入名称筛选"></el-input>
                </el-form-item>
                <el-form-item label="教师">
                    <el-input v-model="queryParam.teacher_name" placeholder="输入教师名称筛选"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="query()">查询</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="box-card margin-top16" shadow="never">
            <div class="filter-bar horizontal-center-between">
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
                        prop="course_code"
                        label="课程编号"
                        width="180">
                </el-table-column>
                <el-table-column
                        prop="course_name"
                        label="课程名"
                        width="180">
                </el-table-column>
                <el-table-column
                        prop="teacher_id"
                        label="课程教师">
                    <template slot-scope="scope">
                        <span>{{ scope.row.teacher_name }}</span>
                    </template>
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
                        :page-size="queryParam.page_size">
                </el-pagination>
            </div>
        </el-card>

        <CourseAddModDialog :visible.sync="addModDialog.visible" :config="addModDialog.config"
                             @onChange="query()" @onClose="onAddModDialogClose">
        </CourseAddModDialog>
    </div>
</template>

<script>
    import CourseAddModDialog from "./dialog/CourseAddModDialog.vue";

    export default {
        name: 'Course',
        components: {
            CourseAddModDialog
        },
        data() {
            return {
                queryParam: {
                    page: 1,
                    page_size: 10,
                    course_code: null,
                    course_name: null,
                    teacher_name: null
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
                    const data = await this.$api.courseAPI.query(this.queryParam);
                    this.tableData = data.records;
                    this.tableTotalCount = data.total;
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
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
                this.$confirm("确定删除" + row.course_name, {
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
                    const data = await this.$api.courseAPI.del({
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
    .filter-form-inline {

    }

    .filter-form-inline .el-form-item {
        margin-bottom: 0 !important;
    }

    .pagination {
        margin-top: 10px;
        text-align: right;
    }

    .filter-bar {
        padding-bottom: 10px;
    }
</style>