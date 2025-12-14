import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'

import ElementUI from 'element-ui';
/* 引入样式 */
import 'element-ui/lib/theme-chalk/index.css';
Vue.use(ElementUI);

/**
 *  引入重置样式，在node_modules中
 *  可以让浏览器四周的 margin 和 padding 变0
 *
 *  是一个小型的 CSS 文件，它的核心目的是在不同的浏览器中，为 HTML 元素提供一致的、符合现代标准的默认样式。
 *  在不同的浏览器（如 Chrome, Firefox, Safari, Edge）中，<body> 元素的默认 margin 可能不同。有的可能是 8px，有的可能没有。
 *  normalize.css 会将其统一为一个值，确保你的网站在所有浏览器中从同一个基准线开始。
 */
import 'normalize.css/normalize.css';

import API from './api/api.all.js';
// 3. 将 API 对象挂载到 Vue 的原型上
Vue.prototype.$api = API;


Vue.config.productionTip = false


new Vue({
    router,
    store,
    render: h => h(App)
}).$mount('#app')
