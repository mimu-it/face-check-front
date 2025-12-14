<template>
    <div id="app">
        <!-- 是Vue的 <transition> 组件，用于给元素或组件添加进入/离开的过渡效果。
            当设置了 name="transition_router_app"，Vue会自动在以下时机添加对应的CSS类：
            进入过渡（元素显示时）：
            transition_router_app-enter-from（初始状态）
            transition_router_app-enter-active（激活状态）
            transition_router_app-enter-to（结束状态）

            离开过渡（元素隐藏时）：
            transition_router_app-leave-from
            transition_router_app-leave-active
            transition_router_app-leave-to
        -->
        <transition name="transition_router_app">
            <router-view></router-view>
        </transition>
    </div>
</template>

<!-- npm install less@4.1.3 less-loader@7.3.0 --save-dev -->
<!-- CSS 预处理器是 Less -->
<style lang="less">
    #app {
        font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
        /* 在macOS上效果最明显， Windows/Linux系统影响较小 */
        /* 控制网页上字体的抗锯齿渲染方式， Webkit浏览器专用：Chrome、Safari、新版Edge */
        -webkit-font-smoothing: antialiased;
        /* Firefox浏览器专用 */
        -moz-osx-font-smoothing: grayscale;
    }

    nav {
        padding: 30px;

        a {
            font-weight: bold;
            color: #2c3e50;
            /* & 符号代表 父选择器 */
            &.router-link-exact-active {
                color: #42b983;
            }
        }
    }

    .el-main {
        padding: 16px !important;
    }

    .el-container {
        height: 100vh;
        background-color: #f5f7f9;
    }

    .el-header {
        padding: 0;
        color: #333;
        height: 56px !important;
        line-height: 56px;
        box-shadow: rgba(0, 0, 0, 0.1) 0px 1px 1px 0;
        z-index: 9;
        background-color: #fff;
    }

    .el-menu {
        border: 0 !important;
    }

    .h-flex-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .el-pagination {
        padding-right: 0 !important;

        .btn-next {
            margin-right: 0 !important;
        }
    }


    .copyright {
        font-size: 14px;
        text-align: center;
        margin: 50px 0 20px 0;
        color: #81858c;
    }

    .page-title {
        font-size: 24px;
        font-weight: bold;
        color: #606266;
        padding-bottom: 10px;
    }


    /* 让table的cell中的description块能受背景色变化影响，而不是一直白色 */
    .el-descriptions__body {
        background-color: unset !important;
    }

    /* 解决表格中嵌套el-descriptions时出现白色背景的问题 */
    .el-descriptions-row {
        background-color: unset !important;
    }

    /*.el-descriptions :not(.is-bordered) .el-descriptions-item__cell {
            padding-bottom: 0 !important;
        }*/

    /* 布局与table表相关的按钮布局 */
    .table-bar {
        padding: 10px 0;
    }

    .margin-bottom0 {
        margin-bottom: 0;
    }

    .margin-top16 {
        margin-top: 16px;
    }

    /* 修改table的hover高亮行 */
    el-descriptions .el-table tr {
        background-color: unset !important;
    }

    .el-table tbody tr:hover > td {
        /*background-color:#ECF7E5!important;*/
    }

    .el-table tbody tr.hover-row > td.el-table__cell {
        /*background-color:#ECF7E5!important;*/
    }

    /* 改变tooltip的样式 */
    .el-tooltip__popper.is-light {
        background: #fff !important;
        border: 1px solid #dcdfe6 !important;
        color: #606266 !important;
    }

    .el-tooltip__popper[x-placement^=top] .popper__arrow {
        border-top-color: #dcdfe6 !important;
    }

    .el-tooltip__popper[x-placement^=top] .popper__arrow:after {
        border-top-color: #fff !important;
    }

    .el-card__header {
        font-size: 14px !important;
    }

    .bone-form .el-form-item {
        margin-bottom: 0 !important;
    }

    .bone-form .el-form-item__content {
        height: 32px !important;
    }

    /* 解决表单label在上方时，label下面的padding不为0的情况 */
    .el-form--label-top .el-form-item__label {
        padding: 0 !important;
    }

    /* inputNumber相关, 解决边框线被遮挡的问题 */
    .el-input-number--small {
        width: 200px !important;
        line-height: 29px !important;
    }

    /* 解决 inputNumber 数值居中问题，统一向左 */
    .el-input-number .el-input__inner {
        text-align: left !important;
    }

    .el-color-picker__icon,
    .el-input,
    .el-textarea {
        display: block !important;
    }

    /** 整体调整table表的高度 */
    .el-table .el-table__cell {
        padding: 9px 0 !important;
    }

    /*不要使用离开前、离开中、离开后的动画，会导致退出页和进入页同时存在于页面，
          导致两个页面元素同时布局，最后进入页变成从下往上跳跃*/
    /* 进入中 */
    .transition_router_app-enter-active {
        transition: all 0.8s;
    }

    /** 进入前 */
    .transition_router_app-enter {
        opacity: 0;
    }

    /** 进入后 */
    .transition_router_app-enter-to {
        opacity: 1;
    }


    .horizontal-center {
        display: flex;
        /** 两端对齐 */
        justify-content: flex-start;
        align-items: center;
    }

    .horizontal-center-end {
        display: flex;
        /** 两端对齐 */
        justify-content: flex-end;
        align-items: center;
    }

    .horizontal-center-between {
        display: flex;
        /** 两端对齐 */
        justify-content: space-between;
        align-items: center;
    }

    .horizontal-center-center {
        display: flex;
        /** 两端对齐 */
        justify-content: center;
        align-items: center;
    }

    .flex-flow {
        display: flex;
        /* 设置为 Flex 容器 */
        flex-wrap: wrap;
        /* 允许元素换行 */
        gap: 16px;
        /* 卡片间距 */
        justify-content: center;
        /* 水平居中对齐 */
    }

    .gap8 {
        gap: 8px;
    }


    .gutter-15 {
        margin: 15px;
    }

    /** 让 tree 的每项高度自适应内容 */
    .el-tree-node__content {
        height: auto !important;
    }

    .el-tree {
        background-color: transparent !important;
    }

    .card {
        background-color: #FFF;
        border: 1px solid #ebeef5;
        border-radius: 4px;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);

        .top-block {
            padding: 12px 20px;

            .title {
                font-weight: bold;
                font-size: 18px;
                line-height: 24px;
            }

            .content {
                margin-top: 14px;
            }

            .desc {
                font-size: 14px;
                line-height: 18px;
                color: #8E908F;
                margin: 12px 0;
            }

            .attr-val {
                font-size: 22px;
            }
        }

        .bottom-block {
            padding: 12px 20px;
            background-color: #F8FAFC;
            border-top: solid 1px #EDEFF1;
            font-size: 12px;
            line-height: 24px;
            color: #8E908F;
            font-weight: bold;
            color: #8E908F;
        }
    }


    .bone-dialog {
        .el-input__inner {
            /*background-color: #F6F8F7;*/
        }
    }


    .grid-content {
        border-radius: 4px;
        margin-top: 24px;
        box-sizing: border-box;

        .el-input__inner {
            background-color: #FFF;
        }
    }

    .grid-content:first-child {
        margin-top: 0;
    }

    .bg-purple-light {
        background: #F6F7F9;
    }

    .el-tabs__nav-wrap::after {
        height: 1px !important;
    }

    .dotted-divider {
        border-top: 1px dashed #eaecef;
        /* 虚线颜色和宽度 */
        background-color: transparent;
    }

    .el-collapse {
        border-top: 0 !important;
    }

    .el-form--inline .el-form-item {
        vertical-align: center !important;
    }

    .btn-bar .el-form-item__content {
        height: 32px !important;
        margin-top: -1px;
    }


    .purple-btn {
        color: #FFF !important;
        background-color: #8769EB !important;
        border: solid 1px #8769EB !important;
    }

    .sticky-card {
        position: absolute;
        top: -16px;
        left: -16px;
        right: -16px;
        background-color: #FFF;
        padding: 14px 20px 0 20px;
        border-bottom: 1px solid #ebeef5;

        z-index: 999;
    }

    .el-divider--horizontal {
        margin: 0 0 12px 0 !important;
    }

    .ellipsis-single {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }


    .font28 {
        font-size: 28px;
    }

    .text-right{
        text-align: right;
    }

    .copyright {
        font-size: 14px;
        text-align: center;
        margin: 30px 0 20px 0;
    }
</style>
