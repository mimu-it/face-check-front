<template>
    <div class="home">
        <img alt="Vue logo" src="../assets/logo.png">
        <HelloWorld msg="Welcome to Your Vue.js App"/>
        <router-link to="/about">About</router-link>
        <div>{{ totalCount }}</div>
        <div>
            <el-button type="primary" @click="incrementTotalCount">主要按钮</el-button>
        </div>

    </div>
</template>

<script>
    // @ is an alias to /src
    import HelloWorld from '@/components/HelloWorld.vue'

    export default {
        name: 'HomeView',
        components: {
            HelloWorld
        },
        data() {
            return {
                title: 'Vue 生命周期',
                totalCount: 0
            }
        },
        beforeCreate() {
            console.log('beforeCreate: 实例初始化之后，数据观测和事件配置之前');
        },
        created() {
            console.log('created: 实例创建完成，数据观测、属性和方法运算完成');
        },
        beforeMount() {
            console.log('beforeMount: 挂载开始之前，render函数首次被调用');
        },
        mounted() {
            console.log('mounted: el被新创建的vm.$el替换，并挂载到实例上');
        },
        beforeUpdate() {
            console.log('beforeUpdate: 数据更新时，虚拟DOM重新渲染和打补丁之前');
        },
        updated() {
            console.log('updated: 数据更改导致的虚拟DOM重新渲染和打补丁完成');
        },
        beforeDestroy() {
            console.log('beforeDestroy: 实例销毁之前，实例仍然完全可用');
        },
        destroyed() {
            console.log('destroyed: 实例销毁后，所有的事件监听器被移除，子实例也被销毁');
        },
        methods: {
            incrementTotalCount() {
                this.totalCount ++;
            }
        }
    }
</script>
