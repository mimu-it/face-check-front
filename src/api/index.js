// src/api/index.js

import axios from 'axios';
import urls from './urls'; // 引入集中管理的 URL
//import { getToken, removeToken } from '@/utils/auth'; // (可选) 引入 Token 工具

// 1. 创建 Axios 实例
const service = axios.create({
    baseURL: urls.baseUrl, // 基础 URL
    timeout: 10000, // 请求超时时间
    headers: {
        'Content-Type': 'application/json;charset=utf-8',
    },
});

// 2. 请求拦截器 (Request Interceptor)
service.interceptors.request.use(
    (config) => {
        // 在发送请求之前做些什么
        // 例如：添加 Token
        // const token = getToken();
        const token = "987654321";
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`; // 假设后端使用 Bearer Token 认证
        }
        return config;
    },
    (error) => {
        // 对请求错误做些什么
        console.error('请求拦截器错误:', error);
        return Promise.reject(error);
    }
);

// 3. 响应拦截器 (Response Interceptor)
service.interceptors.response.use(
    (response) => {
        console.log("response:", response)
        // 对响应数据做点什么
        const res = response.data;

        // 根据后端约定的状态码进行判断
        // 例如：res.state === true 代表成功
        if (res.state !== true) {
            // 可以在这里统一处理错误，比如弹窗提示
            console.error(`请求失败: ${res.message}`);

            // 示例：处理 401 未授权错误
            if (res.error_code === "session_expired") {
                //removeToken(); // 清除 Token
                // 可以在这里跳转到登录页
                this.$router.push('/login');
            }

            // 将错误向下传递，让调用方可以捕获
            return Promise.reject(new Error(res.message || 'Error'));
        } else {
            // 只返回数据部分，简化调用方的处理
            return res.data;
        }
    },
    (error) => {
        // 对响应错误做点什么
        console.error('响应拦截器错误:', error);
        // 可以在这里处理网络错误、超时等
        let errorMessage = '网络请求异常，请稍后重试';
        if (error.message.includes('timeout')) {
            errorMessage = '请求超时，请稍后重试';
        }
        // 弹窗提示错误信息
        // ElMessage.error(errorMessage); // 如果使用 Element Plus
        return Promise.reject(error.response.data);
    }
);

// 4. 封装通用的请求方法
const request = {
    get(url, params = {}) {
        return service.get(url, { params });
    },

    post(url, data = {}) {
        return service.post(url, data);
    },

    put(url, data = {}) {
        return service.put(url, data);
    },

    delete(url, params = {}) {
        return service.delete(url, { params });
    },

    patch(url, data = {}) {
        return service.patch(url, data);
    },
};

export default request;