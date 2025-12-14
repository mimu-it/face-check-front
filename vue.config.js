const {defineConfig} = require('@vue/cli-service')


/**
 * npm install --save-dev compression-webpack-plugin
 * 使用 webpack 进行 gzip 压缩的方式
 * html、js、css资源，使用 gzip 后通常可以将体积压缩70%以上
 * @type {never}
 */
const CompressionPlugin = require('compression-webpack-plugin');

/**
 *  '@': resolve('src')  在使用这个函数
 * @param dir
 * @returns {*}
 */
// 是 Node.js 中导入内置 path 模块的方式，用于处理文件和目录路径。
const path = require('path')
function resolve(dir) {
    /**
     * 关键变量说明
     * __dirname：当前执行文件的目录绝对路径
     * __filename：当前执行文件的绝对路径
     */
    return path.join(__dirname, dir)
}


module.exports = defineConfig({
    transpileDependencies: true,
    /**
     * 手动添加的参数
     * 是 webpack 中一个重要的配置选项，用于指定应用在服务器中的基本路径
     * publicPath: '/my-app/', 将访问：http://localhost:8080/my-app/ 而不是 http://localhost:8080/
     * new VueRouter中的 base 应该和 publicPath 一致
     * new VueRouter中的 base 定义路由的基础路径, base: '/admin/'，那么 /home 实际路径为 /admin/home
     *
     * vue.config.js 的 publicPath, 定义静态资源的基础路径, 影响 JS、CSS、图片等资源的加载路径, 主要用于构建输出的资源配置
     *
     * 影响js
     * <!-- 没有 publicPath -->
     * <script src="/js/app.js"></script>
     * <!-- 有 publicPath -->
     * <script src="/my-app/js/app.js"></script>
     *
     * 影响图片
     * const imageUrl = require('./assets/logo.png')
     * publicPath: '/sub/' => /sub/img/logo.2d8efhg.png
     * publicPath: '/' => /img/logo.2d8efhg.png
     *
     * 影响css
     * <!-- publicPath: '/sub/' -->
     * <link href="/sub/css/app.css" rel="stylesheet">
     *
     * process.env.VUE_APP_BASE_URL
     * 对应工程目录下的
     * .env
     * .env.development
     * .env.production
     * 文件，这几个文件也需要手动新建
     *
     * process.env.NODE_ENV 是 Node.js 中的一个环境变量，用于标识当前应用的运行环境。
     *
     * 开发环境 - 本地开发时
     * process.env.NODE_ENV === 'development'
     *
     * 生产环境 - 部署到服务器
     * process.env.NODE_ENV === 'production'
     *
     * 测试环境 - 运行测试时
     * process.env.NODE_ENV === 'test'
     *
     * npm run serve    # => NODE_ENV=development
     * npm run build    # => NODE_ENV=production
     * npm run test     # => NODE_ENV=test
     */
    publicPath: process.env.VUE_APP_BASE_URL,
    /**
     * 用于指定构建输出的目录
     * outputDir 指定了 npm run build 命令执行后，打包生成的文件存放的目录
     */
    outputDir: 'dist',
    /**
     * assetsDir 指定了构建后静态资源（JS、CSS、图片、字体等）在输出目录中的子目录名称
     * 不设置 assetsDir时
     * dist/
     ├── css/
     │   ├── app.4c855c62.css
     │   └── chunk-vendors.76a63643.css
     ├── js/
     │   ├── app.8d9e2a1f.js
     │   └── chunk-vendors.6a1d1c2e.js
     ├── img/
     │   └── logo.82b9c7a5.png
     ├── favicon.ico
     └── index.html
     *
     * 配置 assetsDir: 'static'
     * dist/
     ├── static/           ← 所有静态资源都放在 static 目录下
     │   ├── css/
     │   │   ├── app.4c855c62.css
     │   │   └── chunk-vendors.76a63643.css
     │   ├── js/
     │   │   ├── app.8d9e2a1f.js
     │   │   └── chunk-vendors.6a1d1c2e.js
     │   ├── img/
     │   │   └── logo.82b9c7a5.png
     │   └── favicon.ico
     └── index.html
     * 最终资源路径 = publicPath + assetsDir + 资源文件名
     */
    assetsDir: 'static',

    /**
     * Source Map 是一个信息文件，里面存储着压缩代码对应原始源代码的位置映射关系。
     * productionSourceMap: true
     * // 原始源代码
     * function calculateTotal(price, quantity) {
     *     const tax = 0.1;
     *     return price * quantity * (1 + tax);
     * }
     *
     * productionSourceMap: false
     * // 压缩后代码
     * function c(p,q){return p*q*1.1}
     *
     * 构建速度提升 30%-50%
     */
    productionSourceMap: false,
    /**
     * devServer给我们提供了开发过程中的服务器，只适用于开发环境，真实环境使用nginx做改写
     */
    devServer: {
        // 前端访问端口
        port: 8881,
        // 代理配置
        proxy: {
            '/api': {
                // 对应springboot的程序启动端口
                target: 'http://localhost:8080/',
                /**
                 * changeOrigin: true 的核心作用是：在开发阶段，将你的前端请求代理到另一个目标服务器时，修改 HTTP 请求头中的 Host 字段，使其与目标服务器的域名匹配。
                 * 它的主要目的是解决跨域问题和规避后端服务器对 Host 的校验。
                 *
                 * 当开发服务器转发这个请求时，默认情况下，它发出的请求头中的 Host 字段仍然是原始值，即 localhost:3000。
                 *
                 * // 代理服务器发出的请求头 (默认情况下)
                 * Host: localhost:3000
                 * Origin: http://localhost:3000
                 * 很多后端服务器（尤其是配置了虚拟主机或进行了安全校验的）会检查 Host 头。如果发现 Host 不是它预期的 api.example.com，它可能会拒绝这个请求，返回 404 或 403 错误。
                 *
                 * 当设置了 changeOrigin: true 后，代理服务器会在转发请求时，将 Host 头修改为目标服务器的地址。
                 * // 代理服务器发出的请求头 (changeOrigin: true 时)
                 * Host: api.example.com
                 * Origin: https://api.example.com // 注意，有些代理实现也会修改 Origin
                 * 这样，从后端服务器的视角来看，这个请求就像是从一个合法的、与它同域的客户端发来的一样，从而成功通过校验并返回数据。
                 */
                changeOrigin: true,
                // 移除路径前缀
                pathRewrite: {
                    '^/api': ''
                }
            }
        },
        /**
         *
         * 浏览器行为：对于 http://ourdomain.com/user/profile 这个 URL，浏览器会向你的服务器（比如 Nginx, Apache, Express.js）发起一个 GET /user/profile 的请求。
         * 服务器行为：你的服务器上，大概率并没有一个名为 user 的实际目录，更没有里面的 profile 文件。因此，服务器在它的静态文件目录里找不到这个资源，就会返回一个 404 Not Found 错误。
         * Vue App 未加载：由于服务器返回了 404，浏览器根本接收不到你的 index.html 文件，而没有 index.html，你的 Vue 应用（包括 Vue Router）就无法启动。所以路由接管也就无从谈起了。
         *
         * 解决了无法通过浏览器链接直接访问页面的问题
         * 没有 historyApiFallback 时：
         *
         * 开发阶段访问 http://localhost:3000/user/profile
         * 开发服务器收到对 /user/profile 的请求
         * 服务器在静态文件中查找 user/profile.html 文件
         * 找不到该文件，返回 404 错误
         *
         * 有 historyApiFallback 时：
         * 开发阶段访问 http://localhost:3000/user/profile
         * 开发服务器收到对 /user/profile 的请求
         * 服务器在静态文件中查找 user/profile.html 文件
         * 找不到该文件，但配置了 historyApiFallback
         * 回退到返回 index.html
         * 在 historyApiFallback: true 的情况下，刷新 http://localhost:8881/face-check/student 会返回 http://localhost:8881/index.html。
         * 前端 JavaScript 加载，路由系统识别 /user/profile 并渲染对应组件
         */
        // 方法1：简单配置
        //historyApiFallback: true
        historyApiFallback : {
            index: process.env.VUE_APP_BASE_URL + 'index.html'
        }
        //historyApiFallback: {
            /**
             * 处理除了 /api、/assets、/static 开头的所有路径
             * 确保 API 请求不会被错误地返回 HTML
             * 其他路径如果是 404 都会去找 index.html
             */
        //    rewrites: [
        //        {
        //            from: /^(?!\/(api|assets|static)).+/,
        //            to: '/index.html'
        //        }
        //    ]
        //}
    },
    configureWebpack: {
        name: process.env.VUE_APP_SYSTEM_TITLE || '管理系统',
        resolve: {
            /**
             * // 没有别名
             * import Button from '../../../../components/Button.vue'
             * // 使用别名后
             * import Button from '@/components/Button.vue'
             *
             * resolve(dir) 是自定义函数
             */
            alias: {
                '@': resolve('src')
            }
        },
        plugins: [
            /**
             * 使用gzip解压缩静态文件
             * 需要安装 npm install compression-webpack-plugin@^6.1.1
             */
            new CompressionPlugin({
                test: /\.(js|css|html)?$/i,     // 压缩文件格式
                filename: '[path][base].gz[query]',   // 压缩后的文件名
                algorithm: 'gzip',              // 使用gzip压缩
                minRatio: 0.8                   // 压缩率小于1才会压缩
            })
        ],
    },
})
