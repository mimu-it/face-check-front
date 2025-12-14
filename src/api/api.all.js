// src/api/user.js

import request from './index'; // 引入封装好的 request
import urls from './urls';     // 引入 URL


const faceAPI = {
    /**
     * 查询
     * @param data
     * @returns {*}
     */
    check(data) {
        return request.post(urls.face.check, data);
    },
}


const courseAPI = {
    /**
     * 查询
     * @param data
     * @returns {*}
     */
    query(data) {
        return request.get(urls.course.query, data);
    },
    /**
     * 新增
     * @param {Object} data - 登录信息 { username, password }
     * @returns {Promise}
     */
    add(data) {
        return request.post(urls.course.add, data);
    },
    /**
     * 获取信息
     * @returns {Promise}
     */
    detail(id) {
        return request.get(urls.course.detail + id);
    },
    /**
     * 修改
     * @returns {Promise}
     */
    update(data) {
        return request.put(urls.course.update, data);
    },
    /**
     * 删除
     * @returns {Promise}
     */
    del(data) {
        return request.delete(urls.course.del, data);
    },
}


// 用户模块 API
const studentAPI = {
    /**
     * 查询
     * @param data
     * @returns {*}
     */
    query(data) {
        return request.get(urls.student.query, data);
    },
    /**
     * 新增
     * @param {Object} data - 登录信息 { username, password }
     * @returns {Promise}
     */
    add(data) {
        return request.post(urls.student.add, data);
    },
    /**
     * 获取信息
     * @returns {Promise}
     */
    detail(id) {
        return request.get(urls.student.detail + id);
    },
    /**
     * 修改
     * @returns {Promise}
     */
    update(data) {
        return request.put(urls.student.update, data);
    },
    /**
     * 删除
     * @returns {Promise}
     */
    del(data) {
        return request.delete(urls.student.del, data);
    },
};

const teacherAPI = {
    /**
     * 查询
     * @param data
     * @returns {*}
     */
    query(data) {
        return request.get(urls.teacher.query, data);
    },
    /**
     * 用户登录
     * @param {Object} data - 登录信息 { username, password }
     * @returns {Promise}
     */
    add(data) {
        return request.post(urls.teacher.add, data);
    },

    /**
     * 获取用户信息
     * @returns {Promise}
     */
    detail(id) {
        return request.get(urls.teacher.detail + id);
    },

    /**
     * 用户登出
     * @returns {Promise}
     */
    update(data) {
        return request.put(urls.teacher.update, data);
    },
    /**
     * 删除
     * @returns {Promise}
     */
    del(data) {
        return request.delete(urls.teacher.del, data);
    },
};


const courseScheduleAPI = {
    /**
     * 查询
     * @param data
     * @returns {*}
     */
    query(data) {
        return request.get(urls.courseSchedule.advancedQuery, data);
    },
    /**
     * 用户登录
     * @param {Object} data - 登录信息 { username, password }
     * @returns {Promise}
     */
    add(data) {
        return request.post(urls.courseSchedule.add, data);
    },

    /**
     * 获取用户信息
     * @returns {Promise}
     */
    detail(id) {
        return request.get(urls.courseSchedule.detail + id);
    },

    /**
     * 用户登出
     * @returns {Promise}
     */
    update(data) {
        return request.put(urls.courseSchedule.update, data);
    },
    /**
     * 删除
     * @returns {Promise}
     */
    del(data) {
        return request.delete(urls.courseSchedule.del, data);
    },
};



const reportAPI = {
    make(data) {
        return request.get(urls.report.make, data);
    },
}

/**
 * import API from './api.js';
 * // 使用：API.studentAPI, API.teacherAPI
 *
 * // 或者解构
 * import { studentAPI, teacherAPI } from './api.js';
 */
export default {
    faceAPI,
    studentAPI,
    teacherAPI,
    courseAPI,
    courseScheduleAPI,
    reportAPI
};