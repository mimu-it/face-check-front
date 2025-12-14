import Vue from 'vue'
import VueRouter from 'vue-router'
import MainLayout from '@/views/MainLayout.vue'
import Student from '@/views/student/Student.vue'
import Teacher from '@/views/teacher/Teacher.vue'
import Course from '@/views/course/Course.vue'
import Report from '@/views/report/Report.vue'
import CourseSchedule from '@/views/course_schedule/CourseSchedule.vue'
import FaceDetection from '@/views/FaceDetection2.vue'

/**
 * 解决反复点击菜单触发
 * NavigationDuplicated: Avoided redundant navigation to current location: "/student"
 * 的问题
 */
const originalPush = VueRouter.prototype.push;
VueRouter.prototype.push = function push(location) {
    return originalPush.call(this, location).catch(err => {
        if (err.name !== 'NavigationDuplicated') {
            throw err;
        }
    });
};

Vue.use(VueRouter)

const routes = [
    {
        path: '/',
        name: 'MainLayout',
        component: MainLayout,
        children: [
            // 学生管理模块
            {
                path: 'report', // 路由路径（kebab-case）
                name: 'Report', // 路由命名（PascalCase，与组件名一致）
                component: Report,
                meta: { title: '汇总报表' } // 可附加元信息（如页面标题）
            },
            // 学生管理模块
            {
                path: 'student', // 路由路径（kebab-case）
                name: 'Student', // 路由命名（PascalCase，与组件名一致）
                component: Student,
                meta: { title: '学生列表' } // 可附加元信息（如页面标题）
            },
            {
                path: 'teacher', // 路由路径（kebab-case）
                name: 'Teacher', // 路由命名（PascalCase，与组件名一致）
                component: Teacher,
                meta: { title: '教师列表' } // 可附加元信息（如页面标题）
            },
            {
                path: 'course', // 路由路径（kebab-case）
                name: 'Course', // 路由命名（PascalCase，与组件名一致）
                component: Course,
                meta: { title: '课程列表' } // 可附加元信息（如页面标题）
            },
            {
                path: 'course-schedule', // 路由路径（kebab-case）
                name: 'CourseSchedule', // 路由命名（PascalCase，与组件名一致）
                component: CourseSchedule,
                meta: { title: '课程打卡规则' } // 可附加元信息（如页面标题）
            },
            {
                path: 'face-detection', // 路由路径（kebab-case）
                name: 'FaceDetection', // 路由命名（PascalCase，与组件名一致）
                component: FaceDetection,
                meta: { title: '学生列表' } // 可附加元信息（如页面标题）
            }
        ]
    },
    {
        path: '/about',
        name: 'about',
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        //component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
    }
]

const router = new VueRouter({
    mode: 'history',
    base: process.env.VUE_APP_BASE_URL,
    routes
})

export default router
