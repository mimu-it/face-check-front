<template>
    <!-- :visible.sync 修饰符其实是个双向绑定的语法糖，一般用于“双向绑定”props的时候，类似v-model -->
    <el-dialog :title="config.title" :visible.sync="dialogVisible" :width="width" modal-append-to-body append-to-body
               :close-on-click-modal="false" @close="onClose">
        <div class="bone-dialog">
            <div class="horizontal-center-center">
                <div>
                    <div class="video-container">
                        <video v-if="isCameraActive"  ref="videoElement" autoplay playsinline></video>
                        <div v-else>
                            <el-image v-if="formIU.base64_image" :src="formIU.base64_image"></el-image>
                        </div>
                    </div>

                    <div class="controls">
                        <el-button size="mini"
                                   :disabled="isCameraActive == true"
                                   @click="openCamera()"
                                   type="primary">
                            <span>开启摄像头</span>
                        </el-button>

                        <el-button size="mini"
                                   :disabled="isCameraActive == false"
                                   @click="captureImage"
                                   type="success">
                            <span>拍摄照片</span>
                        </el-button>

                        <el-button size="mini"
                                   :disabled="isCameraActive == false || isCameraHoldOn == false"
                                   @click="continueVideo"
                                   class="btn-capture">
                            <span>继续</span>
                        </el-button>

                        <el-button size="mini"
                                   :disabled="isCameraActive == false"
                                   @click="stopCamera()"
                                   type="warning">
                            <span>关闭摄像头</span>
                        </el-button>
                    </div>
                </div>
            </div>

            <el-form :model="formIU" ref="formIU" :rules="validatorRules" size="small" label-position="top">
                <el-form-item label="学号" :label-width="formLabelWidth" prop="student_number">
                    <el-input v-model="formIU.student_number" placeholder="请输入内容"></el-input>
                </el-form-item>

                <el-form-item label="姓名" :label-width="formLabelWidth" prop="name">
                    <el-input v-model="formIU.name" placeholder="请输入内容"></el-input>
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
        name: 'StudentAddModDialog',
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
                    else {
                        this.stopCamera();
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
                /** 保留原始图片，确认时，比较，相等就不更新面部图片 */
                origin_base64_image: null,
                formIU: {
                    id: null,
                    version: null,
                    student_number: null,
                    name: null,
                    base64_image: null,
                },
                // 表单验证
                validatorRules: {
                    student_number: [
                        { required: true, message: '学号不能为空', trigger: 'blur' }
                    ],
                    name: [
                        { required: true, message: '姓名不能为空', trigger: 'blur' }
                    ],
                    base64_image: [
                        { required: true, message: '脸部图片不能为空' }
                    ]
                }, // 当前为空对象，需要添加验证规则
                isCameraActive: false,
                isCameraHoldOn: false,
                imageCaptured: null,
                stream: null,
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
                this.origin_base64_image = null;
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
                    const rowData = await this.$api.studentAPI.detail(id);
                    for (let attr in this.formIU) {
                        if (Util.isNone(rowData)) {
                            return
                        }

                        let attrValue = rowData[attr];
                        // 只复制我们需要的属性
                        this.formIU[attr] = Util.isNone(attrValue) ? "" : attrValue;
                    }

                    this.origin_base64_image = rowData.base64_image;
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

                if(!Util.isBlank(this.imageCaptured)) {
                    postJson.base64_image = this.imageCaptured;
                }

                if(postJson.base64_image == this.origin_base64_image) {
                    delete postJson.base64_image;
                }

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
                    const data = await this.$api.studentAPI.add(postJson);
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
                    const data = await this.$api.studentAPI.update(postJson);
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
            },
            openCamera() {
                this.isCameraActive = true;
                this.startCamera();
            },
            async startCamera() {
                try {
                    //this.isCameraActive = true;
                    // 请求摄像头访问权限
                    this.stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            width: { ideal: 400 },
                            height: { ideal: 400 }
                        },
                        audio: false
                    });

                    // 将视频流绑定到video元素
                    this.$refs.videoElement.srcObject = this.stream;
                } catch (error) {
                    console.error('无法访问摄像头:', error);
                    //alert('无法访问摄像头，请确保已授予摄像头权限并且摄像头正常工作。');
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },

            stopCamera() {
                this.formIU.base64_image = this.origin_base64_image;
                this.imageCaptured = null;
                if (this.stream) {
                    // 停止所有视频轨道
                    this.stream.getTracks().forEach(track => track.stop());
                    this.stream = null;
                }

                this.isCameraActive = false;
                this.isCameraHoldOn = false;
                // 清理 video 元素的 srcObject
                if (this.$refs.videoElement) {
                    this.$refs.videoElement.srcObject = null;
                }
            },

            continueVideo() {
                // 取消拍照了就不暂停了
                this.isCameraHoldOn = false;
                const video = this.$refs.videoElement;
                video.play();
            },

            captureImage() {
                if (!this.isCameraActive) return;
                // 拍照了就暂停了
                this.isCameraHoldOn = true;

                // 创建canvas元素用于捕获图像
                // 只在内存中创建了一个 canvas 元素
                // 它存在于 JavaScript 运行时环境的内存中
                // 但还没有被插入到 DOM 树中
                const canvas = document.createElement('canvas');
                const video = this.$refs.videoElement;

                video.pause();

                // 设置canvas尺寸与视频相同
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                // 绘制当前视频帧到canvas
                const context = canvas.getContext('2d');
                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                // 将canvas内容转换为数据URL
                this.imageCaptured = canvas.toDataURL('image/png');
                console.log("this.imageCaptured:", this.imageCaptured);
            },
        }
    }
</script>