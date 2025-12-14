let util = {};

util.isFunction = function (o) {
    return Object.prototype.toString.call(o) === '[object Function]';
}

util.isArray = function (o) {
    return Object.prototype.toString.call(o) === '[object Array]';
}


util.isPlainObject = function (obj) {
    if (typeof obj !== 'object' || obj === null) return false;

    const proto = Object.getPrototypeOf(obj);
    return proto === Object.prototype || proto === null; // 允许 Object.create(null)
}

util.isNone = function (o) {
    return o == undefined || o == null;
}


util.join = function (separator, ...strs) {
    let joinStr = "";
    for (let str of strs) {
        joinStr += separator + str;
    }

    if (joinStr.length > 0) {
        return joinStr.substring(separator.length);
    }

    return joinStr;
}

// 驼峰转换下划线
util.toSnakeCase = function (name) {
    if (!name) return '';
    // 处理首字母大写的情况
    let snakeCase = name[0].toLowerCase();
    for (let i = 1; i < name.length; i++) {
        if (name[i] === name[i].toUpperCase() && name[i].match(/[A-Z]/)) {
            snakeCase += '_' + name[i].toLowerCase();
        } else {
            snakeCase += name[i];
        }
    }
    return snakeCase;
}

/**
 * // 示例用法
 console.log(underscoreToPascalCase('user_name')); // 输出: UserName
 console.log(underscoreToPascalCase('user_age_info')); // 输出: UserAgeInfo
 console.log(underscoreToPascalCase('id')); // 输出: Id
 console.log(underscoreToPascalCase('_first_name')); // 输出: FirstName
 console.log(underscoreToPascalCase('hello_world_example')); // 输出: HelloWorldExample
 * @param str
 * @returns {*}
 */
util.snakeToPascalCase = function (str) {
    // 先转换为普通驼峰，再将首字母大写
    return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
        .replace(/^[a-z]/, (letter) => letter.toUpperCase());
}


util.deepCopy = function (value) {
    return JSON.parse(JSON.stringify(value));
}

util.trim = function (value) {
    return (value.toString() || "").replace(/(^\s*)|(\s*$)/g, "");
}

util.isBlank = function (value) {
    return (value == undefined || value == null || util.trim(value) === "");
}


util.removeNullProperties = function (obj) {
    const newObj = { ...obj };
    for (const key in newObj) {
        if (newObj[key] === null) {
            delete newObj[key];
        }
    }
    return newObj;
}


util.startsWith = function (content, str) {
    let reg = new RegExp("^" + str);
    return reg.test(content);
}

util.endsWith = function (content, str) {
    let reg = new RegExp(str + "$");
    return reg.test(content);
}

util.concatTips = function (tips) {
    let content = "";
    let numArgs = arguments.length; // 获取实际被传递参数的数值。
    for (let i = 0; i < numArgs; i++) { // 获取参数内容。
        content += " " + arguments[i];
    }
    return content;
}

util.simpleClone = function (obj) {
    let simpleCloneObj = {};
    for (let item in obj) {
        simpleCloneObj[item] = obj[item];
    }
    return simpleCloneObj
}

util.enhanceDate = function () {
    // 对Date的扩展，将 Date 转化为指定格式的String   
    // 月(M)、日(d)、小时(H)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，   
    // 年(y)可以用 1-4 个占位符，毫秒(S)只能用 1 个占位符(是 1-3 位的数字)   
    // 例子：   
    // (new Date()).Format("yyyy-MM-dd HH:mm:ss.S") ==> 2006-07-02 08:09:04.423   
    // (new Date()).Format("yyyy-M-d H:m:s.S")      ==> 2006-7-2 8:9:4.18   
    Date.prototype.format = function (fmt) { //author: meizz
        var o = {
            "M+": this.getMonth() + 1, //月份   
            "d+": this.getDate(), //日   
            "h+": this.getHours(), //小时   
            "m+": this.getMinutes(), //分   
            "s+": this.getSeconds(), //秒   
            "q+": Math.floor((this.getMonth() + 3) / 3), //季度   
            "S": this.getMilliseconds() //毫秒   
        };
        if (/(y+)/.test(fmt))
            fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (var k in o)
            if (new RegExp("(" + k + ")").test(fmt))
                fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        return fmt;
    }
}

util.todayZero = function () {
    return new Date(new Date().toLocaleDateString()).getTime();
}

util.formatCurrency = function (num) {
    num = num.toString().replace(/\$|,/g, '');
    if (isNaN(num))
        num = "0";
    let sign = (num == (num = Math.abs(num)));
    num = Math.floor(num * 100 + 0.50000000001);
    let cents = num % 100;
    num = Math.floor(num / 100).toString();
    if (cents < 10)
        cents = "0" + cents;
    for (var i = 0; i < Math.floor((num.length - (1 + i)) / 3); i++)
        num = num.substring(0, num.length - (4 * i + 3)) + ',' +
            num.substring(num.length - (4 * i + 3));
    return (((sign) ? '' : '-') + num + '.' + cents);
}

util.validateCommon = function (oHxValidator, validatorKey, rule, value, callback) {
    let errorCode = oHxValidator.validate(validatorKey, value);
    if (!callback) {
        return errorCode;
    }

    if (errorCode) {
        callback(new Error(errorCode));
    }
    callback();
}


util.arrayBufferToBase64 = function (buffer) {
    let binary = '';
    let bytes = new Uint8Array(buffer);
    let len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}


util.debounce = function (fn, wait) {
    let timer = null;
    return function () {
        if (timer !== null) {
            clearTimeout(timer);
        }
        timer = setTimeout(fn, wait);
    }
}



/**
     * 从JWT中提取并解析载荷信息
     * @param {string} token - JWT字符串
     * @returns {object|null} 解析后的载荷对象，失败则返回null
     */
util.getJwtPayload = function (token) {
    try {
        // 检查token是否有效
        if (!token || typeof token !== 'string') {
            throw new Error('无效的JWT令牌');
        }

        // 分割JWT的三个部分
        const parts = token.split('.');
        if (parts.length !== 3) {
            throw new Error('JWT格式不正确');
        }

        // 载荷部分是第二部分
        const payloadPart = parts[1];

        // JWT使用的是Base64URL编码，需要转换为标准Base64
        const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');

        // 解码Base64并解析为JSON对象
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );

        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('解析JWT失败:', error.message);
        return null;
    }
}


util.getImageUrl = function (path, defaultImg = '') {
    // 1. 如果路径为空，直接返回默认图
    if (!path) {
        return defaultImg; // 递归调用自身来处理默认图的路径
    }

    // 2. 正则表达式：简单判断是否为 http 或 https 开头的外链
    const isExternal = /^(https?:\/\/)/i.test(path);

    if (isExternal) {
        // 如果是外链，直接返回
        return path;
    } 
    else {
        // 3. 如果是本地相对路径，使用 require 处理
        // Vue CLI 项目中，src 目录可以用 @ 符号表示
        let serverUrl = process.env.VUE_APP_IMAGE_ENTRY;
        try {
            // require 会在编译时处理路径，并返回最终的图片 URL
            // 注意：require 的路径必须是静态的，或者是 Webpack 能在编译时解析的
            return `${serverUrl}${path}`;
        } catch (error) {
            // 如果 require 失败（例如路径不存在），返回默认图
            console.warn('图片路径错误或资源未找到:', path, error);
            // 防止默认图路径也出错导致无限循环
            if (defaultImg) {
                return getImageUrl(defaultImg, null);
            }
            return '';
        }
    }
}

export default util;