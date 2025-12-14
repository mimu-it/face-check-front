<template>
    <div>
        <el-card class="box-card" shadow="never">
            <el-row>
                <el-col :span="20">
                    <el-form :inline="true" :model="queryParam" class="filter-form-inline" size="small">
                        <el-form-item label="课程编码">
                            <el-input v-model="queryParam.course_code" placeholder="输入编码筛选"></el-input>
                        </el-form-item>
                        <el-form-item label="课程名称">
                            <el-input v-model="queryParam.course_name" placeholder="输入名称筛选"></el-input>
                        </el-form-item>

                        <el-form-item label="日期">
                            <el-date-picker
                                    v-model="queryParam.schedule_date"
                                    type="daterange"
                                    value-format="yyyy-MM-dd"
                                    range-separator="至"
                                    start-placeholder="开始日期"
                                    end-placeholder="结束日期">
                            </el-date-picker>
                        </el-form-item>

                        <el-form-item label="开始时间">
                            <el-time-picker
                                    is-range
                                    arrow-control
                                    v-model="queryParam.start_time"
                                    value-format="HH:mm:ss"
                                    range-separator="至"
                                    start-placeholder="开始时间"
                                    end-placeholder="结束时间"
                                    placeholder="选择时间范围">
                            </el-time-picker>
                        </el-form-item>

                        <el-form-item label="结束时间">
                            <el-time-picker
                                    is-range
                                    arrow-control
                                    v-model="queryParam.end_time"
                                    value-format="HH:mm:ss"
                                    range-separator="至"
                                    start-placeholder="开始时间"
                                    end-placeholder="结束时间"
                                    placeholder="选择时间范围">
                            </el-time-picker>
                        </el-form-item>
                    </el-form>
                </el-col>
                <el-col :span="4">
                    <div class="text-right">
                        <el-button type="primary" @click="query()" size="small">查询</el-button>
                    </div>
                </el-col>
            </el-row>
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
                        prop="schedule_date"
                        label="日期">
                </el-table-column>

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
                        prop="start_time"
                        label="课程开始时间">
                </el-table-column>

                <el-table-column
                        prop="end_time"
                        label="课程结束时间">
                </el-table-column>

                <el-table-column
                        prop="classroom"
                        label="教室"
                        width="180">
                </el-table-column>

                <el-table-column
                        prop="status"
                        label="状态"
                        width="180">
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

        <CourseScheduleAddModDialog :visible.sync="addModDialog.visible" :config="addModDialog.config"
                             @onChange="query()" @onClose="onAddModDialogClose">
        </CourseScheduleAddModDialog>
    </div>
</template>

<script>
    import CourseScheduleAddModDialog from "./dialog/CourseScheduleAddModDialog.vue";

    export default {
        name: 'CourseSchedule',
        components: {
            CourseScheduleAddModDialog
        },
        data() {
            return {
                queryParam: {
                    page: 1,
                    page_size: 10,
                    course_code: null,
                    course_name: null,
                    schedule_date: null,
                    start_time: null,
                    end_time: null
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
                    const data = await this.$api.courseScheduleAPI.query(this.queryParam);
                    console.log(`学生详情:`, data);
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
                this.addModDialog.config.data = row;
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
                    const data = await this.$api.courseScheduleAPI.del({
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
        padding-bottom: 10px;
    }
</style>