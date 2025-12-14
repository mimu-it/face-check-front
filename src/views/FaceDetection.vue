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
                </div>

                <div class="controls">
                    <button @click="startDetection" :disabled="isDetecting || !modelsLoaded">开始检测</button>
                    <button @click="stopDetection" :disabled="!isDetecting">停止检测</button>
                    <button @click="toggleCamera" v-if="hasMultipleCameras">{{ cameraButtonText }}</button>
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
    // 在项目中，你需要通过npm安装这些依赖
    // npm install @tensorflow/tfjs face-api.js
    // 然后在项目中导入
    // import * as faceapi from 'face-api.js';
    import * as faceapi from 'face-api.js';

    // 由于在浏览器环境中，我们使用CDN方式引入
    // 在实际项目中，建议使用npm包管理

    export default {
        name: 'FaceDetection',
        data() {
            return {
                isChecking: false,
                isDetecting: false,
                faceCount: 0,
                detectionFrequency: 0,
                detectionConfidence: 0,
                totalDetections: 0,
                runningTime: 0,
                detectionLog: [],
                statusMessage: '正在加载模型...',
                modelsLoaded: false,
                videoStream: null,
                currentFacingMode: 'user',
                hasMultipleCameras: false,
                detectionInterval: null,
                startTime: 0,
                frameCount: 0,
                lastFpsUpdate: 0,
                faceapi: null
            };
        },
        computed: {
            statusClass() {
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
            }
        },
        async mounted() {
            // 等待face-api.js库加载
            await this.loadFaceAPI();
            await this.loadModels();
            await this.checkMultipleCameras();
            await this.setupCamera();
        },
        methods: {
            // 动态加载face-api.js
            loadFaceAPI() {
                return new Promise((resolve, reject) => {
                    if (this.faceapi) {
                        resolve();
                        return;
                    }

                    // 直接使用已安装的包
                    this.faceapi = faceapi;
                    resolve();
                });
            },

            async loadModels() {
                try {
                    this.statusMessage = '正在加载人脸检测模型...';

                    // 设置本地模型路径 - 根据你的实际目录结构调整
                    const modelPath = '/face-check/face_model/'; // 或者 './models/', '../models/' 等
                    // 或者使用相对路径，如：'./src/assets/models/'

                    //await this.faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);

                    // 1. 加载人脸检测模型
                    await this.faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
                    this.addLog('人脸检测模型加载完成');

                    // 2. 加载面部特征点模型
                    this.statusMessage = '正在加载面部特征点模型...';
                    await this.faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
                    this.addLog('面部特征点模型加载完成');

                    // 3. 加载人脸识别模型（可选）
                    this.statusMessage = '正在加载人脸识别模型...';
                    await this.faceapi.nets.faceRecognitionNet.loadFromUri(modelPath);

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

                    // 获取摄像头权限
                    this.videoStream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            facingMode: this.currentFacingMode,
                            width: { ideal: 640 },
                            height: { ideal: 480 }
                        }
                    });

                    video.srcObject = this.videoStream;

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

            async toggleCamera() {
                this.stopDetection();

                // 切换摄像头
                this.currentFacingMode = this.currentFacingMode === 'user' ? 'environment' : 'user';

                // 停止当前视频流
                if (this.videoStream) {
                    this.videoStream.getTracks().forEach(track => track.stop());
                }

                await this.setupCamera();
                this.addLog(`已切换到${this.currentFacingMode === 'user' ? '前置' : '后置'}摄像头`);
            },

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

                this.addLog('开始人脸检测');
                this.statusMessage = '正在检测人脸...';

                // 开始检测循环
                this.detectionInterval = setInterval(() => {
                    this.detectFaces();
                }, 100);
            },

            async detectFaces() {
                if (!this.isDetecting) return;

                const video = this.$refs.videoElement;
                const canvas = this.$refs.canvasElement;

                if (!video || !canvas) return;

                const displaySize = {
                    width: video.videoWidth || 600,
                    height: video.videoHeight || 450
                };

                // 调整canvas尺寸与视频一致
                this.faceapi.matchDimensions(canvas, displaySize);

                try {
                    // 使用TinyFaceDetectorOptions进行检测
                    const detectionOptions = new this.faceapi.TinyFaceDetectorOptions({
                        inputSize: 224,
                        scoreThreshold: 0.5
                    });

                    // 执行人脸检测
                    const detections = await this.faceapi
                        .detectAllFaces(video, detectionOptions)
                        .withFaceLandmarks();

                    // 更新统计数据
                    this.faceCount = detections.length;
                    this.totalDetections += detections.length;

                    // 计算平均置信度
                    if (detections.length > 0) {
                        const totalScore = detections.reduce((sum, detection) => sum + detection.score, 0);
                        this.detectionConfidence = (totalScore / detections.length * 100).toFixed(1);
                    } else {
                        this.detectionConfidence = 0;
                    }

                    // 更新FPS
                    this.frameCount++;
                    const now = Date.now();
                    if (now - this.lastFpsUpdate >= 1000) {
                        this.detectionFrequency = (this.frameCount * 1000 / (now - this.lastFpsUpdate)).toFixed(1);
                        this.frameCount = 0;
                        this.lastFpsUpdate = now;
                    }

                    // 更新运行时间
                    this.runningTime = Math.floor((Date.now() - this.startTime) / 1000);

                    // 清除canvas并绘制检测结果
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    // 调整检测结果尺寸以匹配显示尺寸
                    const resizedDetections = this.faceapi.resizeResults(detections, displaySize);

                    // 绘制检测框
                    this.faceapi.draw.drawDetections(canvas, resizedDetections);

                    // 绘制面部特征点
                    this.faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

                    if(this.isChecking == false) {
                        this.isChecking = true;

                        this.holdOnCamera();
                        const base64Image = this.captureImage(video);
                        const data = await this.$api.faceAPI.check({
                            device_id: 1,
                            base64_face_image: base64Image
                        });
                        console.log("check result:", data);

                        if(data.state == true && data.data == true) {
                            this.$notify({
                                title: '成功',
                                message: '打卡成功',
                                type: 'success'
                            });
                        }

                        setTimeout(() => {
                            console.log('延迟2秒后执行');
                            this.continueCamera();
                            this.isChecking = false;
                        }, 2000);
                    }

                } catch (error) {
                    console.error('人脸检测错误:', error);
                    this.addLog('检测错误: ' + error.message);
                    this.$notify.error({
                        title: '失败',
                        message: error.message
                    });

                    setTimeout(() => {
                        console.log('延迟2秒后执行');
                        this.continueCamera();
                        this.isChecking = false;
                    }, 2000);
                }
            },

            stopDetection() {
                this.isDetecting = false;
                if (this.detectionInterval) {
                    clearInterval(this.detectionInterval);
                    this.detectionInterval = null;
                }

                // 清除canvas
                const canvas = this.$refs.canvasElement;
                if (canvas) {
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                }

                this.statusMessage = '检测已停止';
                this.addLog('停止人脸检测');
                this.continueCamera();
            },

            addLog(message) {
                const timestamp = new Date().toLocaleTimeString();
                this.detectionLog.unshift(`[${timestamp}] ${message}`);

                // 限制日志数量
                if (this.detectionLog.length > 10) {
                    this.detectionLog.pop();
                }
            },
            holdOnCamera() {
                const video = this.$refs.videoElement;
                video.pause();
            },
            continueCamera() {
                const video = this.$refs.videoElement;
                video.play();
            },
            captureImage(video) {
                // 创建canvas元素用于捕获图像
                // 只在内存中创建了一个 canvas 元素
                // 它存在于 JavaScript 运行时环境的内存中
                // 但还没有被插入到 DOM 树中
                const canvas = document.createElement('canvas');
                // 设置canvas尺寸与视频相同
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                // 绘制当前视频帧到canvas
                const context = canvas.getContext('2d');
                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                // 将canvas内容转换为数据URL
                return canvas.toDataURL('image/png');
            },
        },

        beforeDestroy() {
            this.stopDetection();

            // 停止视频流
            if (this.videoStream) {
                this.videoStream.getTracks().forEach(track => track.stop());
            }
        }
    };
</script>

<style scoped>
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