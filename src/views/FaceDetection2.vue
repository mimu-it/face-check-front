<template>
    <div id="app" class="container">
        <header>
            <h1>Vue2 人脸识别系统</h1>
            <p class="subtitle">基于TensorFlow.js和face-api.js的实时人脸检测应用</p>
        </header>

        <div class="main-content">
            <div class="video-container">
                <div class="video-wrapper">
                    <video ref="videoElement" width="600" height="450" autoplay muted></video>
                    <canvas ref="canvasElement" id="overlay"></canvas>
                    <div v-if="isProcessing" class="processing-overlay">
                        <div class="processing-spinner"></div>
                        <p>正在验证身份...</p>
                    </div>
                </div>

                <div class="controls">
                    <button @click="startDetection" :disabled="isDetecting || !modelsLoaded || isProcessing">开始检测</button>
                    <button @click="stopDetection" :disabled="!isDetecting || isProcessing">停止检测</button>
                    <button @click="toggleCamera" v-if="hasMultipleCameras" :disabled="isProcessing">{{ cameraButtonText }}</button>
                </div>

                <div class="status">
                    <p>
                        <span class="status-indicator" :class="statusClass"></span>
                        {{ statusMessage }}
                    </p>
                </div>
            </div>

            <div class="stats-panel">
                <h2 class="stats-title">检测统计</h2>

                <div class="stat-item">
                    <span>检测到人脸数量:</span>
                    <span class="stat-value">{{ faceCount }}</span>
                </div>

                <div class="stat-item">
                    <span>检测频率:</span>
                    <span class="stat-value">{{ detectionFrequency }} FPS</span>
                </div>

                <div class="stat-item">
                    <span>检测置信度:</span>
                    <span class="stat-value">{{ detectionConfidence }}%</span>
                </div>

                <div class="stat-item">
                    <span>检测总次数:</span>
                    <span class="stat-value">{{ totalDetections }}</span>
                </div>

                <div class="stat-item">
                    <span>运行时间:</span>
                    <span class="stat-value">{{ runningTime }}秒</span>
                </div>

                <div class="stat-item">
                    <span>验证状态:</span>
                    <span class="stat-value" :class="verificationStatusClass">{{ verificationStatus }}</span>
                </div>

                <div class="detection-log">
                    <h3 class="log-title">检测日志</h3>
                    <div v-for="(log, index) in detectionLog" :key="index" class="log-entry">
                        {{ log }}
                    </div>
                </div>
            </div>
        </div>

        <footer>
            <p>Vue2人脸识别演示 &copy; 2023 | 基于TensorFlow.js和face-api.js</p>
        </footer>
    </div>
</template>

<script>
    import * as faceapi from 'face-api.js';

    export default {
        name: 'FaceDetection',
        data() {
            return {
                isDetecting: false,
                isProcessing: false, // 新增：处理中状态
                faceCount: 0,
                detectionFrequency: 0,
                detectionConfidence: 0,
                totalDetections: 0,
                runningTime: 0,
                detectionLog: [],
                statusMessage: '正在加载模型...',
                modelsLoaded: false,
                videoStream: null,
                // 使用自拍摄像头
                currentFacingMode: 'user',
                hasMultipleCameras: false,
                detectionInterval: null,
                startTime: 0,
                frameCount: 0,
                lastFpsUpdate: 0,
                lastDetectionTime: 0, // 新增：上次检测时间
                minDetectionInterval: 3000, // 新增：最小检测间隔(毫秒)
                verificationStatus: '等待验证', // 新增：验证状态
                capturedImage: null // 新增：捕获的图像
            };
        },
        computed: {
            /**
             * 主视频窗口下方的状态
             * @returns {string}
             */
            statusClass() {
                if (this.isProcessing) return 'status-processing';
                if (!this.modelsLoaded && this.statusMessage.includes('加载')) {
                    return 'status-loading';
                } else if (this.modelsLoaded) {
                    return 'status-ready';
                } else {
                    return 'status-error';
                }
            },
            cameraButtonText() {
                return this.currentFacingMode === 'user' ? '切换到后置摄像头' : '切换到前置摄像头';
            },
            verificationStatusClass() {
                switch (this.verificationStatus) {
                    case '验证成功': return 'status-success';
                    case '验证失败': return 'status-failed';
                    default: return 'status-pending';
                }
            }
        },
        async mounted() {
            //await this.loadFaceAPI();
            await this.loadModels();
            await this.checkMultipleCameras();
            await this.setupCamera();
        },
        methods: {
            loadFaceAPI() {
                return new Promise((resolve) => {
                    resolve();
                });
            },

            async loadModels() {
                try {
                    this.statusMessage = '正在加载人脸检测模型...';
                    const modelPath = '/face-check/face_model/';

                    await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
                    this.addLog('人脸检测模型加载完成');

                    this.statusMessage = '正在加载面部特征点模型...';
                    await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
                    this.addLog('面部特征点模型加载完成');

                    this.statusMessage = '正在加载人脸识别模型...';
                    await faceapi.nets.faceRecognitionNet.loadFromUri(modelPath);
                    // 触发statusClass的更新，改变样式
                    this.modelsLoaded = true;
                    this.statusMessage = '模型加载完成，准备开始检测';
                    this.addLog('模型加载成功');
                } catch (error) {
                    console.error('模型加载失败:', error);
                    this.statusMessage = '模型加载失败: ' + error.message;
                    this.addLog('模型加载失败: ' + error.message);
                }
            },

            async setupCamera() {
                try {
                    const video = this.$refs.videoElement;

                    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                        throw new Error('浏览器不支持摄像头访问');
                    }
                    // 是一个浏览器提供的方法，用于请求用户授权，通过设备（如摄像头、麦克风）获取视频和/或音频媒体流。
                    this.videoStream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            facingMode: this.currentFacingMode,
                            width: { ideal: 640 },
                            height: { ideal: 480 }
                        }
                    });

                    video.srcObject = this.videoStream;
                    //用于等待视频元数据加载完成并开始播放
                    return new Promise((resolve) => {
                        video.onloadedmetadata = () => {
                            video.play();
                            resolve();
                        };
                    });
                } catch (error) {
                    console.error('摄像头访问失败:', error);
                    this.statusMessage = '摄像头访问失败: ' + error.message;
                    this.addLog('摄像头访问失败: ' + error.message);
                }
            },

            async checkMultipleCameras() {
                try {
                    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                        this.hasMultipleCameras = false;
                        return;
                    }

                    const devices = await navigator.mediaDevices.enumerateDevices();
                    const videoDevices = devices.filter(device => device.kind === 'videoinput');
                    this.hasMultipleCameras = videoDevices.length > 1;
                } catch (error) {
                    console.error('无法获取摄像头列表:', error);
                    this.hasMultipleCameras = false;
                }
            },
            /**
             * 获取摄像头，如果有前后摄像头，就会显示和这个功能绑定的按钮
             * @returns {Promise<void>}
             */
            async toggleCamera() {
                this.stopDetection();

                this.currentFacingMode = this.currentFacingMode === 'user' ? 'environment' : 'user';
                /**
                 * 一个 MediaStream 包含多个 Track（轨道）：
                 * VideoTrack：视频轨道（来自摄像头）
                 * AudioTrack：音频轨道（来自麦克风）
                 * 每个 Track 代表一个独立的媒体源
                 */
                if (this.videoStream) {
                    this.videoStream.getTracks().forEach(track => track.stop());
                }

                await this.setupCamera();
                this.addLog(`已切换到${this.currentFacingMode === 'user' ? '前置' : '后置'}摄像头`);
            },
            /**
             * 启动定时器，捕获视频流，并检测人脸
             * @returns {Promise<void>}
             */
            async startDetection() {
                if (!this.modelsLoaded) {
                    alert('模型尚未加载完成，请稍后再试');
                    return;
                }

                this.isDetecting = true;
                this.startTime = Date.now();
                this.frameCount = 0;
                this.lastFpsUpdate = Date.now();
                this.totalDetections = 0;
                this.runningTime = 0;
                this.verificationStatus = '等待验证';

                this.addLog('开始人脸检测');
                this.statusMessage = '正在检测人脸...';

                this.detectionInterval = setInterval(() => {
                    this.detectFaces();
                }, 100);
            },
            /**
             * 检测人脸
             * @returns {Promise<void>}
             */
            async detectFaces() {
                if (!this.isDetecting || this.isProcessing) return;

                const video = this.$refs.videoElement;
                const canvas = this.$refs.canvasElement;

                if (!video || !canvas) return;

                const displaySize = {
                    width: video.videoWidth || 600,
                    height: video.videoHeight || 450
                };
                /**
                 * 是 face-api.js 中的一个重要方法，用于将画布的尺寸与显示尺寸进行匹配。让我详细解释它的作用和原理。
                 * 确保画布（Canvas）的尺寸与视频/图像的显示尺寸一致，以便正确地进行人脸检测和绘制。
                 */
                faceapi.matchDimensions(canvas, displaySize);

                try {
                    // TinyFaceDetector: 一个轻量级的人脸检测器，适合实时应用
                    const detectionOptions = new faceapi.TinyFaceDetectorOptions({
                        // 将输入图像缩放为224x224像素进行处理
                        inputSize: 224,
                        // 只返回置信度得分大于0.5的检测结果
                        scoreThreshold: 0.5
                    });

                    const detections = await faceapi
                        // 检测视频中的所有面孔
                        .detectAllFaces(video, detectionOptions)
                        // 在检测到的人脸上添加68个关键点标记（眼睛、鼻子、嘴巴等轮廓）
                        .withFaceLandmarks();

                    this.faceCount = detections.length;
                    this.totalDetections += detections.length;

                    if (detections.length > 0) {
                        /**
                         * reduce(): 遍历所有检测到的人脸
                         * detection.score: 每个人脸检测的置信度得分（0-1之间）
                         * sum: 累加器，保存当前总分
                         * 0: 初始值为0
                         * 作用: 将所有检测到的人脸的置信度得分相加
                         */
                        const totalScore = detections.reduce((sum, detection) => sum + detection.score, 0);
                        /**
                         * totalScore / detections.length: 计算平均得分
                         * × 100: 将0-1的得分转换为0-100的百分比
                         * toFixed(1): 保留1位小数
                         * this.detectionConfidence: 保存最终结果
                         *
                         * 人脸1: 0.85
                         * 人脸2: 0.92
                         * 人脸3: 0.78
                         *
                         * totalScore = 0.85 + 0.92 + 0.78 = 2.55
                         * 平均得分 = 2.55 / 3 = 0.85
                         * 百分比 = 0.85 × 100 = 85.0%
                         * this.detectionConfidence = "85.0"
                         */
                        this.detectionConfidence = (totalScore / detections.length * 100).toFixed(1);

                        // 检查是否应该进行验证（避免频繁验证）
                        /**
                         * currentTime - this.lastDetectionTime: 计算距离上次检测经过的时间
                         * this.minDetectionInterval: 最小检测间隔时间（毫秒）
                         * 条件: 只有当经过的时间大于最小间隔时才执行检测
                         */
                        const currentTime = Date.now();
                        if (currentTime - this.lastDetectionTime > this.minDetectionInterval) {
                            this.lastDetectionTime = currentTime;
                            await this.processFaceVerification(video, detections);
                        }
                    } else {
                        this.detectionConfidence = 0;
                    }

                    // 更新FPS
                    // 如果在1.2秒内处理了30帧 → 30 × 1000 ÷ 1200 = 25.0 FPS
                    this.frameCount++;
                    const now = Date.now();
                    if (now - this.lastFpsUpdate >= 1000) {
                        this.detectionFrequency = (this.frameCount * 1000 / (now - this.lastFpsUpdate)).toFixed(1);
                        this.frameCount = 0;
                        this.lastFpsUpdate = now;
                    }

                    // 更新运行时间
                    this.runningTime = Math.floor((Date.now() - this.startTime) / 1000);

                    // 绘制检测结果
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    const resizedDetections = faceapi.resizeResults(detections, displaySize);
                    faceapi.draw.drawDetections(canvas, resizedDetections);
                    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

                } catch (error) {
                    console.error('人脸检测错误:', error);
                    this.addLog('检测错误: ' + error.message);
                }
            },
            /**
             * 访问后台api，进行头像验证
             * @param video
             * @param detections
             * @returns {Promise<void>}
             */
            async processFaceVerification(video, detections) {
                if (this.isProcessing) return;

                this.isProcessing = true;
                this.verificationStatus = '验证中...';

                try {
                    // 暂停视频流但不停止，保持最后一帧
                    const tracks = this.videoStream.getTracks();
                    tracks.forEach(track => {
                        track.enabled = false; // 禁用轨道而不是停止
                    });

                    // 捕获当前帧
                    const base64Image = this.captureImage(video);
                    this.capturedImage = base64Image;

                    this.addLog('捕获人脸图像，发送验证请求');

                    // 发送验证请求
                    const data = await this.$api.faceAPI.check({
                        device_id: 1,
                        //base64_face_image: base64Image.split(',')[1] // 去掉data:image/png;base64,前缀
                        base64_face_image: base64Image
                    });

                    console.log("验证结果:", data);

                    if (data === true) {
                        this.verificationStatus = '验证成功';
                        this.addLog('人脸验证成功');
                        this.$notify({
                            title: '成功',
                            message: '打卡成功',
                            type: 'success'
                        });

                        // 验证成功后暂停检测2秒
                        await this.delay(2000);
                    } else {
                        this.verificationStatus = '验证失败';
                        this.addLog('人脸验证失败');
                        this.$notify.error({
                            title: '失败',
                            message: '验证失败，请重试'
                        });
                    }

                } catch (error) {
                    console.error('验证过程错误:', error);
                    this.verificationStatus = '验证错误';
                    this.addLog('验证错误: ' + error.message);
                    this.$notify.error({
                        title: '错误',
                        message: error.message || '验证过程发生错误'
                    });
                } finally {
                    // 恢复视频流
                    const tracks = this.videoStream.getTracks();
                    tracks.forEach(track => {
                        track.enabled = true;
                    });

                    // 短暂延迟后恢复处理状态
                    await this.delay(500);
                    this.isProcessing = false;
                }
            },
            /**
             * 截图
             */
            captureImage(video) {
                // 1. 创建画布元素
                const canvas = document.createElement('canvas');
                // 2. 设置画布尺寸与视频尺寸一致
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                // 3. 获取2D绘图上下文
                const context = canvas.getContext('2d');
                // 4. 将视频的当前帧绘制到画布上
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                // 5. 将画布内容转换为base64格式的图片数据
                return canvas.toDataURL('image/jpeg', 0.8); // 使用JPEG格式减小文件大小
            },
            /**
             * 异步版本的等待
             * @param ms
             * @returns {Promise<any>}
             */
            delay(ms) {
                return new Promise(resolve => setTimeout(resolve, ms));
            },
            /**
             * 关闭检测
             */
            stopDetection() {
                this.isDetecting = false;
                this.isProcessing = false;

                if (this.detectionInterval) {
                    clearInterval(this.detectionInterval);
                    this.detectionInterval = null;
                }

                // 恢复视频流如果被暂停
                if (this.videoStream) {
                    const tracks = this.videoStream.getTracks();
                    tracks.forEach(track => {
                        track.enabled = true;
                    });
                }

                // 清除canvas
                const canvas = this.$refs.canvasElement;
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                }

                this.statusMessage = '检测已停止';
                this.verificationStatus = '等待验证';
                this.addLog('停止人脸检测');
            },

            addLog(message) {
                const timestamp = new Date().toLocaleTimeString();
                this.detectionLog.unshift(`[${timestamp}] ${message}`);
                if (this.detectionLog.length > 10) {
                    this.detectionLog.pop();
                }
            }
        },

        beforeDestroy() {
            this.stopDetection();
            if (this.videoStream) {
                this.videoStream.getTracks().forEach(track => track.stop());
            }
        }
    };
</script>

<style scoped>
    /* 原有样式保持不变，新增以下样式 */
    .processing-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        border-radius: 10px;
        z-index: 10;
    }

    .processing-spinner {
        width: 50px;
        height: 50px;
        border: 5px solid #f3f3f3;
        border-top: 5px solid #FF416C;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 15px;
    }

    .processing-overlay p {
        color: white;
        font-size: 1.2rem;
        font-weight: bold;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    .status-processing {
        background: #FFA500;
        animation: pulse 1.5s infinite;
    }

    .status-success {
        color: #4CD964;
    }

    .status-failed {
        color: #FF3B30;
    }

    .status-pending {
        color: #FFA500;
    }

    .video-wrapper {
        position: relative;
    }



    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    body {
        background: linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d);
        color: white;
        min-height: 100vh;
        padding: 20px;
    }
    .container {
        max-width: 1200px;
        margin: 0 auto;
    }
    header {
        text-align: center;
        margin-bottom: 30px;
        padding: 20px;
        background: rgba(0, 0, 0, 0.3);
        border-radius: 15px;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
    }
    h1 {
        font-size: 2.5rem;
        margin-bottom: 10px;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    }
    .subtitle {
        font-size: 1.2rem;
        opacity: 0.9;
    }
    .main-content {
        display: flex;
        flex-wrap: wrap;
        gap: 30px;
        justify-content: center;
    }
    .video-container {
        flex: 1;
        min-width: 500px;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 15px;
        padding: 20px;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
    }
    .video-wrapper {
        position: relative;
        width: 100%;
        border-radius: 10px;
        overflow: hidden;
    }
    video {
        width: 100%;
        border-radius: 10px;
        background: #000;
    }
    canvas {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }
    .controls {
        display: flex;
        gap: 15px;
        margin-top: 20px;
        justify-content: center;
    }
    button {
        padding: 12px 25px;
        border: none;
        border-radius: 50px;
        background: linear-gradient(45deg, #FF416C, #FF4B2B);
        color: white;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }
    button:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    }
    button:disabled {
        background: #6c757d;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
    }
    .stats-panel {
        flex: 1;
        min-width: 300px;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 15px;
        padding: 25px;
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
    }
    .stats-title {
        font-size: 1.5rem;
        margin-bottom: 20px;
        text-align: center;
        color: #FFD700;
    }
    .stat-item {
        display: flex;
        justify-content: space-between;
        padding: 15px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .stat-value {
        font-weight: bold;
        color: #4CD964;
    }
    .detection-log {
        margin-top: 30px;
        background: rgba(0, 0, 0, 0.3);
        border-radius: 10px;
        padding: 15px;
        max-height: 200px;
        overflow-y: auto;
    }
    .log-title {
        font-size: 1.2rem;
        margin-bottom: 10px;
        color: #FFD700;
    }
    .log-entry {
        padding: 8px;
        border-radius: 5px;
        margin-bottom: 8px;
        background: rgba(255, 255, 255, 0.1);
    }
    .status-indicator {
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        margin-right: 10px;
    }
    .status-loading {
        background: #FFD700;
        animation: pulse 1.5s infinite;
    }
    .status-ready {
        background: #4CD964;
    }
    .status-error {
        background: #FF3B30;
    }
    @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.5; }
        100% { opacity: 1; }
    }
    footer {
        text-align: center;
        margin-top: 40px;
        padding: 20px;
        font-size: 0.9rem;
        opacity: 0.8;
    }
    @media (max-width: 768px) {
        .main-content {
            flex-direction: column;
        }
        .video-container, .stats-panel {
            min-width: 100%;
        }
    }
</style>