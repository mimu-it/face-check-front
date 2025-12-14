<template>
    <!-- :visible.sync 修饰符其实是个双向绑定的语法糖，一般用于“双向绑定”props的时候，类似v-model -->
    <el-dialog :title="config.title" :visible.sync="dialogVisible" :width="width" modal-append-to-body append-to-body
               :close-on-click-modal="false" @close="onClose">
        <div class="bone-dialog">
            <el-form :model="formIU" ref="formIU" :rules="validatorRules" size="small" label-position="top">
                <el-form-item label="课程编码" :label-width="formLabelWidth" prop="course_code">
                    <el-input v-model="formIU.course_code" placeholder="请输入内容"></el-input>
                </el-form-item>
                <el-form-item label="课程名称" :label-width="formLabelWidth" prop="course_name">
                    <el-input v-model="formIU.course_name" placeholder="请输入内容"></el-input>
                </el-form-item>
                <el-form-item label="教师" :label-width="formLabelWidth" prop="teacher_id">
                    <el-input v-model="formIU.teacher_id" placeholder="请输入内容"></el-input>
                </el-form-item>
            </el-form>
        </div>
        <div slot="footer" class="dialog-footer">
            <el-button @click="close" size="small">取消</el-button>
            <el-button type="primary" @click="confirm" size="small">确认</el-button>
        </div>
    </el-dialog>
</template>
<script>
    import Util from '@/util/util.js';
    export default {
        name: 'CourseAddModDialog',
        components: {

        },
        props: {
            // 对应组件中的属性 <MyComponent :visible="true" />
            visible: {
                type: Boolean,     // 类型：布尔值
                default() {        // 默认值函数
                    return false;  // 默认返回 false
                }
            },
            // 对应组件中的属性
            // <MyComponent :config="{ title: '标题', size: 'large' }" />
            // <MyComponent :config="pageConfig" />
            config: {
                type: Object,      // 类型：对象
                default() {        // 默认值函数
                    return {};     // 默认返回空对象
                }
            },

        },
        computed: {
            dialogVisible: {
                /**
                 * 页面初始化时会先执行一次 get 好比与computed的getter属性
                 * 监视 data 中 visible 的属性值，只有发生改变时，它们才会重新求值，否则取缓存中的
                 */
                get: function () {
                    if (this.visible === true) {
                        this.$nextTick(() => {
                            this.fillForm();
                        });
                    }

                    return this.visible;
                },
                /**
                 * 监视当前属性值的变化，当属性值发生变化时执行，
                 * 更新相关的属性数据，类似于 watch 的功能
                 */
                set: function (val) {
                    /** 配合 :visible.sync 使用
                     *  .sync 修饰符其实是个双向绑定的语法糖，一般用于“双向绑定”props的时候，类似v-model
                     *  elementui中的dialog组件，它有个prop 叫visible，在使用该组件的时候，我们希望点击dialog 右上角的x号，或者点击遮罩层，隐藏dialog。
                     *  但是我们没法在子组件去直接修改父组件绑定visible属性的变量，
                     *  按照规则，我们需要在dialog里emit一个事件，然后在父组件的处理方法中去修改该值，但是这样写太麻烦了，
                     *  因此，我们使用了.sync修饰符，然后约定子组件使用emit(‘update:visible’,false)，让父组不用写处理方法就可以修改绑定visible属性的变量。
                     * */
                    this.$emit('update:visible', val);
                }
            },
            width() {
                if (Util.isBlank(this.config.width)) {
                    return "420px";
                }
                return this.config.width;
            },
        },
        data() {
            return {
                formLabelWidth: "100",
                formIU: {
                    id: null,
                    version: null,
                    course_code: null,
                    course_name: null,
                    teacher_id: null
                },
                // 表单验证
                validatorRules: {
                    course_code: [
                        { required: true, message: '课程编码不能为空', trigger: 'blur' },
                    ],
                    course_name: [
                        { required: true, message: '课程名称不能为空', trigger: 'blur' },
                    ],
                    teacher_id: [
                        { required: true, message: '教师不能为空', trigger: 'blur' },
                    ]
                }
            }
        },
        /**
         * resetFields() 的参照值基于 created
         */
        created() {

        },
        mounted() {
            this.$nextTick(() => {

            });
        },
        methods: {
            /**
             * 执行关闭操作
             */
            close() {
                this.$emit("onClose");
                this.dialogVisible = false;
            },
            /**
             * 响应关闭事件
             */
            onClose() {
                this.resetOutOfFormIU();
                this.$refs.formIU.resetFields();
            },
            resetOutOfFormIU() {
                this.formIU.id = null;
                this.formIU.version = null;
            },
            /**
             * 触发数据变更反馈
             */
            triggerChange() {
                this.$emit("onChange");
            },
            /**
             * 将传入的 data 填充给 formIU
             */
            async fillForm() {
                const id = this.config.data.id;
                if(Util.isBlank(id)) {
                    return ;
                }

                try {
                    const rowData = await this.$api.courseAPI.detail(id);
                    for (let attr in this.formIU) {
                        if (Util.isNone(rowData)) {
                            return
                        }

                        let attrValue = rowData[attr];
                        // 只复制我们需要的属性
                        this.formIU[attr] = Util.isNone(attrValue) ? "" : attrValue;
                    }
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },
            /**
             * 确定按钮
             */
            confirm() {
                let postJson = {
                    ...this.formIU
                };

                this.$refs['formIU'].validate((valid) => {
                    if (valid) {
                        if (!Util.isBlank(this.formIU.id) && !Util.isBlank(this.formIU.version)) {
                            this.update(postJson);
                        } else {
                            this.add(postJson);
                        }
                    } else {
                        this.$notify.error({
                            title: '错误',
                            message: "校验失败"
                        });
                    }
                })
            },
            /** 新增配置项 */
            async add(postJson) {
                try {
                    const data = await this.$api.courseAPI.add(postJson);
                    console.log(`新增:`, data);
                    this.triggerChange();
                    this.close();
                    this.$notify({
                        title: '成功',
                        message: '新增成功',
                        type: 'success'
                    });
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },
            /** 修改配置项 */
            async update(postJson) {
                try {
                    const data = await this.$api.courseAPI.update(postJson);
                    console.log(`修改:`, data);
                    this.triggerChange();
                    this.close();
                    this.$notify({
                        title: '成功',
                        message: '修改成功',
                        type: 'success'
                    });
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            }
        }
    }
</script>