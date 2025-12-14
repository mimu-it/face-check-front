const host = process.env.VUE_APP_API_BASE_URL; // 从环境变量中获取基础 URL，这是最佳实践
const baseUrl = process.env.VUE_APP_BASE_URL; // 从环境变量中获取基础 URL，这是最佳实践

module.exports = {
    /**
     * 基础 URL, springboot的服务是 http://localhost:8080/demo/name
     * 没有 VUE_APP_BASE_URL = '/face-check/'
     * 所以这里是""
     */
    baseUrl: "",
    /**
     * 人脸检测模块
     */
    face: {
        check: `/api/face/check`,
    },
    course: {
        query: `/api/course/query`,
        detail: `/api/course/`,
        add: `/api/course/add`,
        update: `/api/course/update`,
        del: `/api/course/`,
    },
    // 学生模块
    student: {
        // /api会被改写去掉
        query: `/api/student/query`,
        detail: `/api/student/`,
        add: `/api/student/add`,
        update: `/api/student/update`,
        del: `/api/student/`,
    },
    teacher: {
        // /api会被改写去掉
        query: `/api/teacher/query`,
        detail: `/api/teacher/`,
        add: `/api/teacher/add`,
        update: `/api/teacher/update`,
        del: `/api/teacher/`,
    },
    courseSchedule: {
        query: `/api/course-schedule/query`,
        advancedQuery: `/api/course-schedule/advanced-query`,
        detail: `/api/course-schedule/`,
        add: `/api/course-schedule/add`,
        update: `/api/course-schedule/update`,
        del: `/api/course-schedule/`,
    },
    report: {
        make: `/api/report/make`,
    }
};