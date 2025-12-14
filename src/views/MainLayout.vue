<template>
    <el-container ref="ref__container">
        <el-aside ref="ref__aside" width="auto" class="t-aside">
            <el-header class="logo horizontal-flex-center-all">
                <transition name="el-fade-in-linear">
                    <span>人脸考勤</span>
                </transition>
            </el-header>

            <div class="el-scrollbar">
                <el-menu :default-active="sideMenuCurrentIndex" class="el-menu-vertical" @select="handleSelect" @close="handleClose" :collapse="isCollapse"
                         background-color="#515a6e"
                         text-color="hsla(0,0%,100%,.7)"
                         active-text-color="#2d8cf0">
                    <el-submenu index="biz">
                        <template slot="title">
                            <i class="el-icon-date"></i>
                            <span slot="title">业务</span>
                        </template>
                        <el-menu-item index="Report">报表</el-menu-item>
                        <el-menu-item index="Student">学生</el-menu-item>
                        <el-menu-item index="Teacher">教师</el-menu-item>
                        <el-menu-item index="Course">课程</el-menu-item>
                        <el-menu-item index="CourseSchedule">打卡规则</el-menu-item>
                    </el-submenu>
                    <el-submenu index="config">
                        <template slot="title">
                            <i class="el-icon-setting"></i>
                            <span slot="title">配置</span>
                        </template>
                        <el-menu-item index="FaceDetection">选项1</el-menu-item>
                        <el-menu-item index="1-2">选项2</el-menu-item>
                    </el-submenu>
                </el-menu>
            </div>
        </el-aside>


        <el-container>
            <el-header class="banner">
                <div class="banner-lf">
                    <div>
                        <i  style="display: block; cursor: pointer"></i>
                    </div>
                </div>

                <div class="h-flex-between">

                    <el-dropdown>
                        <div class="banner-avatar">
                            <el-avatar size="small" :src="circleUrl" style="display: block; margin: 0 10px;"></el-avatar>
                            <span>管理员</span>
                        </div>

                        <el-dropdown-menu slot="dropdown">
                            <el-dropdown-item
                                    @click.native="adminInfo().handleChangeAdminInfo()">设置</el-dropdown-item>
                            <el-dropdown-item @click.native="handleLogout">登出</el-dropdown-item>
                        </el-dropdown-menu>
                    </el-dropdown>
                </div>

            </el-header>

            <el-main ref="mainDom">
                <!-- 子页面内容 -->
                <transition name="transition_router">
                    <router-view></router-view>
                </transition>

                <div class="copyright">Copyright©1999-2025 XXXX技术有限公司</div>
            </el-main>
        </el-container>
    </el-container>
</template>

<script>
    export default {
        name: 'Index',
        components: {

        },
        data() {
            return {
                sideMenuCurrentIndex: "student",
                circleUrl: null,
                isCollapse: false,
                isAdmin: false,
                adminId: null,
                adminVersion: null,
                screenHeight: 0,
                screenWidth: 0,
                collapseFreeze: false,
                // 角色选择
                roleUsed: null,
                /** tenantId 为0的user可以选tenantId */
                tenantId: null,
                tenantOptions: []
            };
        },
        created: function () {

        },
        beforeDestroy() {

        },
        destroyed() {

        },
        mounted() {

        },
        watch: {
            '$route.path': {
                handler(newVal, oldVal) {
                    if(newVal === oldVal) {
                        return;
                    }

                    /**
                     * 根据当前页面访问路径高亮菜单对应的选项
                     */
                    this.focusSideMenuIndex();
                },
                // 立即执行一次侦听器的回调函数，而不是等到被侦听的值第一次发生变化时才执行。
                // 用户刷新浏览器时，$route.path 没有"变化"（因为它就是当前路径）
                // 没有 immediate: true：focusSideMenuIndex() 不会执行 → 菜单不会高亮
                // 有 immediate: true：页面加载后立即执行一次 → 菜单正确高亮
                immediate: true  // 立即执行一次,非常重要，这样刷新浏览器就会触发，有助于触发侧边菜单响应高亮菜单选项
            }
        },
        computed: {

        },
        methods: {
            /**
             * 根据当前页面访问路径高亮菜单对应的选项
             */
            focusSideMenuIndex() {
                // 让商品编辑的页面也能高亮"分类"菜单
                let name = this.$route.name;
                console.log("this.$route.path:", this.$route)
                this.sideMenuCurrentIndex = name;
            },
            handleSelect(key, keyPath) {
                console.log(key, keyPath);
                this.$router.push({name: key});
            },
            handleClose(key, keyPath) {
                console.log(key, keyPath);
            }
        }
    }
</script>
<style>
    /** 不要使用离开前、离开中、离开后的动画，会导致退出页和进入页同时存在于页面，
            导致两个页面元素同时布局，最后进入页变成从下往上跳跃
        */
    /** 进入中 */
    .transition_router-enter-active {
        transition: all 0.8s;
    }

    /** 进入前 */
    .transition_router-enter {
        opacity: 0;
    }

    /** 进入后 */
    .transition_router-enter-to {
        opacity: 1;
    }
</style>

<style scoped>
    .t-aside {
        background-color: #515a6e !important;
        overflow: hidden !important;
    }

    .el-menu-vertical:not(.el-menu--collapse) {
         width: 200px;
     }

    .el-scrollbar {
        height: 100%;
    }

    .logo {
        text-align: center;
        background-color: #2792D2 !important;
        color: #fff !important;
        font-weight: 300;
        font-size: 16px;
    }

    .banner {
        padding: 0 20px;
        display: flex;
        /** 两端对齐 */
        justify-content: space-between;
        align-items: center;
    }

    .banner-lf {
        display: flex;
        /** 两端对齐 */
        justify-content: flex-start;
        align-items: center;
    }

    .banner-avatar {
        display: flex;
        /** 两端对齐 */
        justify-content: flex-end;
        align-items: center;
        cursor: pointer;
    }

    .banner-item-space {
        margin-left: 50px;
    }

    .role-label {
        font-size: 14px;
        color: #606266;
        padding: 0 6px;
    }
</style>