<template>
    <div class="app-container">
        <!-- 主要内容 -->
        <div class="main container">
            <!-- 筛选与统计区域 -->
            <div class="stats-section">
                <!-- 月份切换与统计摘要 -->
                <div class="stats-card month-card">
                    <div class="month-header">
                        <h2 class="section-title">{{ currentMonthText }}</h2>
                        <div class="month-nav">
                            <button class="btn btn-icon" @click="changeMonth(-1)">
                                <i class="fa fa-chevron-left"></i>
                            </button>
                            <button class="btn btn-primary" @click="goToToday">
                                <i class="fa fa-home"></i> 今天
                            </button>
                            <button class="btn btn-icon" @click="changeMonth(1)">
                                <i class="fa fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>

                    <!-- 统计摘要 -->
                    <div class="stats-summary">
                        <div class="stat-item">
                            <p class="stat-label">本月课程数</p>
                            <p class="stat-value">{{ totalCourses }}</p>
                        </div>
                        <div class="stat-item">
                            <p class="stat-label">平均签到率</p>
                            <p class="stat-value">{{ avgAttendance }}%</p>
                        </div>
                    </div>
                </div>

                <!-- 签到统计图表 -->
                <div class="stats-card chart-card">
                    <h2 class="section-title">签到统计趋势</h2>
                    <div class="chart-container">
                        <canvas ref="attendanceChart" id="attendance-chart"></canvas>
                    </div>
                </div>
            </div>

            <!-- 日历主体 -->
            <div class="calendar-card">
                <!-- 星期头部 -->
                <div class="calendar-header">
                    <div class="calendar-weekday">周日</div>
                    <div class="calendar-weekday">周一</div>
                    <div class="calendar-weekday">周二</div>
                    <div class="calendar-weekday">周三</div>
                    <div class="calendar-weekday">周四</div>
                    <div class="calendar-weekday">周五</div>
                    <div class="calendar-weekday">周六</div>
                </div>

                <!-- 日历格子 -->
                <div class="calendar-grid">
                    <!-- 空白格子（上月） -->
                    <div v-for="(empty, index) in emptyDaysBefore"
                            :key="'empty-' + index"
                            class="calendar-day empty-day"></div>

                    <!-- 当月日期格子 -->
                    <div v-for="dayData in calendarData"
                            :key="'day-' + dayData.date"
                            class="calendar-day"
                            :class="{ 'today': isToday(dayData.date) }"
                            @click="showDayDetails(dayData.date)">
                        <div class="day-date">{{ dayData.date }}</div>
                        <div class="courses-container">
                            <div v-for="course in dayData.courses"
                                    :key="course.id"
                                    class="course-item"
                                    :class="courseTypes[Math.floor(Math.random() * courseTypes.length)]"
                                    :title="`${course.name} ${course.time}\n签到: ${course.attended}/${course.max_students} (${(course.attended/course.max_students*100).toFixed(0)}%)`">
                                <span class="course-name">{{ course.name }}</span>
                                <span class="course-rate">({{ (course.attended/course.max_students*100).toFixed(0) }}%)</span>
                                <!--span class="course-rate">({{ course.attended }})</span-->
                            </div>
                            <div v-if="dayData.courses.length === 0" class="no-course">无课程安排</div>
                        </div>
                    </div>

                    <!-- 空白格子（下月） -->
                    <div v-for="(empty, index) in emptyDaysAfter"
                            :key="'empty-after-' + index"
                            class="calendar-day empty-day"></div>
                </div>
            </div>


            <el-dialog :title="selectedDateText + '详情'" :visible.sync="showDetails" width="400px">
                <div>
                    <div class="details-container">
                        <div v-if="!selectedDayData || selectedDayData.courses.length === 0" class="no-course-details">
                            <i class="fa fa-calendar-o"></i>
                            <p>当日无课程安排</p>
                        </div>
                        <div v-else class="">
                            <!-- 总计 -->
                            <div class="total-stats-card" v-if="selectedDayData">
                                <h3 class="total-title">当日统计</h3>
                                <div class="total-stats">
                                    <div class="total-stat-item">
                                        <p class="stat-small-label">课程总数</p>
                                        <p class="stat-value">{{ selectedDayData.courses.length }} 节</p>
                                    </div>
                                    <div class="total-stat-item">
                                        <p class="stat-small-label">总应到人数</p>
                                        <p class="stat-value">{{ selectedDayData.total_students }} 人</p>
                                    </div>
                                    <div class="total-stat-item">
                                        <p class="stat-small-label">总签到率</p>
                                        <p class="stat-value attended">
                                            {{ selectedDayData.total_students > 0
                                            ? (selectedDayData.total_attended / selectedDayData.total_students * 100).toFixed(1)
                                            : 0 }}%
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div v-for="course in selectedDayData?.courses"
                                 :key="course.id"
                                 class="course-detail-card"
                                 :class="course.color">
                                <div class="course-header">
                                    <h3 class="course-title">{{ course.name }}</h3>
                                    <span class="course-time">{{ course.time }}</span>
                                </div>
                                <div class="course-stats">
                                    <div class="stat-block">
                                        <p class="stat-small-label">应到人数</p>
                                        <p class="stat-value">{{ course.max_students }} 人</p>
                                    </div>
                                    <div class="stat-block">
                                        <p class="stat-small-label">实到人数</p>
                                        <p class="stat-value attended">{{ course.attended }} 人</p>
                                    </div>
                                </div>
                                <div>
                                    <!--div class="progress-fill"
                                            :style="{ width: `${(course.attended / course.max_students * 100).toFixed(1)}%` }"></div-->

                                    <el-progress :text-inside="true" :stroke-width="26" :percentage="Number(`${(course.attended / course.max_students * 100).toFixed(1)}`)"></el-progress>
                                </div>
                                <p class="rate-text">签到率: {{ (course.attended / course.max_students * 100).toFixed(1) }}%</p>
                            </div>

                        </div>
                    </div>
                </div>
            </el-dialog>

        </div>

    </div>
</template>

<script>
    /**
     * 安装 npm install chart.js font-awesome
     * # 安装 Chart.js
     npm install chart.js
     */
    import Chart from 'chart.js/auto'
    import 'font-awesome/css/font-awesome.min.css'

    export default {
        name: 'Report',
        data() {
            return {
                currentDate: new Date(),
                currentYear: new Date().getFullYear(),
                currentMonth: new Date().getMonth(),
                calendarData: [],
                emptyDaysBefore: 0,
                emptyDaysAfter: 0,
                showDetails: false,
                selectedDayData: null,
                chartInstance: null,
                courseTypes: ['primary', 'secondary', 'accent', 'danger']
            }
        },
        computed: {
            // 当前日期文本
            currentDateText() {
                const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }
                return new Date().toLocaleDateString('zh-CN', options)
            },
            // 当前月份文本
            currentMonthText() {
                const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月',
                    '七月', '八月', '九月', '十月', '十一月', '十二月']
                return `${this.currentYear}年 ${monthNames[this.currentMonth]}`
            },
            // 本月总课程数
            totalCourses() {
                // 对数组 this.calendarData 进行累加计算
                return this.calendarData.reduce((sum, day) => sum + day.courses.length, 0)
            },
            // 平均签到率
            avgAttendance() {
                let totalAttendanceRate = 0
                let daysWithCourses = 0

                this.calendarData.forEach(day => {
                    if (day.total_students > 0) {
                        const rate = (day.total_attended / day.total_students) * 100
                        totalAttendanceRate += rate
                        daysWithCourses++
                    }
                })

                return daysWithCourses > 0 ? (totalAttendanceRate / daysWithCourses).toFixed(1) : 0
            },
            // 选中日期文本
            selectedDateText() {
                if (!this.selectedDayData) return ''
                const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月',
                    '七月', '八月', '九月', '十月', '十一月', '十二月']
                return `${this.currentYear}年${monthNames[this.currentMonth]}${this.selectedDayData.date}日`
            }
        },
        mounted() {
            this.renderCalendar()
            this.initAttendanceChart()
        },
        methods: {
            async query(year, month) {
                try {
                    const rowData = await this.$api.reportAPI.make({
                        year: year,
                        month: month + 1
                    });

                    console.log(rowData)
                    return rowData;
                } catch (error) {
                    this.$notify.error({
                        title: '错误',
                        message: error.message
                    });
                }
            },
            // 生成模拟数据
            generateMockData(year, month) {
                const data = []
                //new Date(year, month + 1, 0) 创建日期对象时，由于月份month+1指定了下个月，日期设为0，所以实际上得到的是下个月的第0天，即上个月的最后一天。
                const daysInMonth = new Date(year, month + 1, 0).getDate()

                // 为每个日期生成随机课程和签到数据
                for (let day = 1; day <= daysInMonth; day++) {
                    const date = new Date(year, month, day)
                    const dayOfWeek = date.getDay()

                    // 周末课程较少
                    const courseCount = dayOfWeek === 0 || dayOfWeek === 6
                        ? Math.floor(Math.random() * 2)
                        : Math.floor(Math.random() * 4) + 1

                    const courses = []

                    // 生成课程数据
                    for (let i = 0; i < courseCount; i++) {
                        const courseTypes = ['primary', 'secondary', 'accent', 'danger']
                        const courseNames = [
                            '前端开发', '后端架构', 'UI设计', '产品经理',
                            '数据分析', '人工智能', '移动开发', '云计算'
                        ]

                        const maxStudents = Math.floor(Math.random() * 50) + 20
                        const attended = Math.floor(Math.random() * maxStudents)

                        courses.push({
                            id: `${year}${month}${day}-${i}`,
                            name: courseNames[Math.floor(Math.random() * courseNames.length)],
                            color: courseTypes[Math.floor(Math.random() * courseTypes.length)],
                            maxStudents,
                            attended,
                            time: `${9 + i}:00 - ${11 + i}:00`
                        })
                    }

                    data.push({
                        date: day,
                        dayOfWeek,
                        courses,
                        totalAttended: courses.reduce((sum, course) => sum + course.attended, 0),
                        totalStudents: courses.reduce((sum, course) => sum + course.maxStudents, 0)
                    })
                }

                return data
            },
            // 计算空白格子数量
            calculateEmptyDays() {
                // 获取当月第一天是星期几
                const firstDayOfMonth = new Date(this.currentYear, this.currentMonth, 1).getDay()
                this.emptyDaysBefore = firstDayOfMonth

                // 获取当月天数
                const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate()

                // 计算需要补充的空白格子数（6行 * 7列 = 42个格子）
                const totalCells = firstDayOfMonth + daysInMonth
                this.emptyDaysAfter = 42 - totalCells
            },
            // 渲染日历
            async renderCalendar() {
                this.calendarData = await this.query(this.currentYear, this.currentMonth)
                this.calculateEmptyDays()
                this.updateAttendanceChart()
            },
            // 切换月份
            changeMonth(direction) {
                this.currentMonth += direction

                // 处理年份切换
                if (this.currentMonth < 0) {
                    this.currentMonth = 11
                    this.currentYear--
                } else if (this.currentMonth > 11) {
                    this.currentMonth = 0
                    this.currentYear++
                }

                this.renderCalendar()
            },
            // 返回今天
            goToToday() {
                this.currentDate = new Date()
                this.currentYear = this.currentDate.getFullYear()
                this.currentMonth = this.currentDate.getMonth()
                this.renderCalendar()
            },
            // 判断是否是今天
            isToday(day) {
                const today = new Date()
                return today.getFullYear() === this.currentYear &&
                    today.getMonth() === this.currentMonth &&
                    today.getDate() === day
            },
            // 显示日期详情
            showDayDetails(day) {
                const dayData = this.calendarData.find(item => item.date === day)
                if (!dayData) return

                this.selectedDayData = dayData
                this.showDetails = true

                // 滚动到详情区域
                setTimeout(() => {
                    const detailsCard = document.querySelector('.details-card')
                    if (detailsCard) {
                        detailsCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                }, 100)
            },
            // 初始化签到统计图表
            initAttendanceChart() {
                const ctx = this.$refs.attendanceChart?.getContext('2d')
                if (!ctx) return

                // 准备图表数据
                const labels = this.calendarData.map(day => day.date)
                const attendanceRates = this.calendarData.map(day =>
                    day.total_students > 0 ? ((day.total_attended / day.total_students) * 100).toFixed(1) : 0
                )
                const courseCounts = this.calendarData.map(day => day.courses.length)

                this.chartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [
                            {
                                label: '签到率 (%)',
                                data: attendanceRates,
                                backgroundColor: 'rgba(79, 70, 229, 0.7)',
                                borderColor: 'rgba(79, 70, 229, 1)',
                                borderWidth: 1,
                                yAxisID: 'y'
                            },
                            {
                                label: '课程数',
                                data: courseCounts,
                                backgroundColor: 'rgba(16, 185, 129, 0.7)',
                                borderColor: 'rgba(16, 185, 129, 1)',
                                borderWidth: 1,
                                yAxisID: 'y1',
                                type: 'line'
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                max: 100,
                                title: {
                                    display: true,
                                    text: '签到率 (%)'
                                }
                            },
                            y1: {
                                beginAtZero: true,
                                position: 'right',
                                grid: {
                                    drawOnChartArea: false
                                },
                                title: {
                                    display: true,
                                    text: '课程数'
                                }
                            }
                        },
                        plugins: {
                            tooltip: {
                                mode: 'index',
                                intersect: false
                            },
                            legend: {
                                position: 'top',
                            }
                        }
                    }
                })
            },
            // 更新签到统计图表
            updateAttendanceChart() {
                if (!this.chartInstance) return

                // 更新数据
                const attendanceRates = this.calendarData.map(day =>
                    day.total_students > 0 ? ((day.total_attended / day.total_students) * 100).toFixed(1) : 0
                )
                const courseCounts = this.calendarData.map(day => day.courses.length)

                this.chartInstance.data.labels = this.calendarData.map(day => day.date)
                this.chartInstance.data.datasets[0].data = attendanceRates
                this.chartInstance.data.datasets[1].data = courseCounts

                this.chartInstance.update()
            }
        }
    }
</script>

<style scoped>
    /* 全局样式 */
    .app-container {
        font-family: 'Inter', system-ui, sans-serif;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
    }

    .container {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
    }

    /* 头部样式 */
    .header {
        background-color: #4F46E5;
        color: white;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        padding: 16px 0;
    }

    .header .container {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .header-title {
        font-size: 20px;
        font-weight: bold;
        margin: 0;
        display: flex;
        align-items: center;
    }

    .header-title i {
        margin-right: 8px;
    }

    .header-actions {
        display: flex;
        align-items: center;
        gap: 16px;
    }

    .current-date {
        font-size: 14px;
        display: none;
    }

    /* 按钮样式 */
    .btn {
        padding: 8px 16px;
        border-radius: 6px;
        border: none;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: background-color 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .btn-primary {
        background-color: white;
        color: #4F46E5;
    }

    .btn-primary:hover {
        background-color: #f3f4f6;
    }

    .btn-icon {
        padding: 8px;
        background-color: transparent;
        color: #4b5563;
        font-size: 16px;
        width: 36px;
        height: 36px;
    }

    .btn-icon:hover {
        background-color: #f3f4f6;
    }

    /* 主要内容 */
    .main {
        flex: 1;
        padding: 24px 0;
    }

    /* 统计区域 */
    .stats-section {
        display: flex;
        flex-direction: column;
        gap: 24px;
        margin-bottom: 24px;
    }

    .stats-card {
        background-color: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        padding: 20px;
        transition: box-shadow 0.2s;
    }

    .stats-card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .section-title {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin: 0 0 16px 0;
        display: flex;
        align-items: center;
    }

    .section-title i {
        margin-right: 8px;
        color: #4F46E5;
    }

    /* 月份卡片 */
    .month-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
    }

    .month-nav {
        display: flex;
        gap: 8px;
    }

    .stats-summary {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
    }

    .stat-item {
        background-color: #f9fafb;
        border-radius: 6px;
        padding: 12px;
    }

    .stat-label {
        font-size: 12px;
        color: #6b7280;
        margin: 0 0 4px 0;
    }

    .stat-value {
        font-size: 24px;
        font-weight: bold;
        color: #4F46E5;
        margin: 0;
    }

    /* 图表卡片 */
    .chart-container {
        height: 300px;
        position: relative;
    }

    /* 日历卡片 */
    .calendar-card {
        background-color: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        padding: 20px;
        margin-bottom: 24px;
    }

    .calendar-header {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        margin-bottom: 8px;
    }

    .calendar-weekday {
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        color: #4b5563;
    }

    .calendar-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;
    }

    .calendar-day {
        height: 100px;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 8px;
        transition: all 0.2s;
        display: flex;
        flex-direction: column;
        cursor: pointer;
    }

    .calendar-day:hover {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .calendar-day.today {
        background-color: rgba(79, 70, 229, 0.05);
        border-color: #4F46E5;
    }

    .empty-day {
        background-color: #f9fafb;
        border-color: #f3f4f6;
        cursor: default;
    }

    .day-date {
        font-size: 14px;
        font-weight: 600;
        color: #4b5563;
        margin-bottom: 4px;
    }

    .calendar-day.today .day-date {
        color: #4F46E5;
    }

    .courses-container {
        flex: 1;
        overflow: hidden;
    }

    .course-item {
        font-size: 12px;
        border-radius: 4px;
        padding: 2px 4px;
        margin-bottom: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .no-course {
        font-size: 12px;
        color: #9ca3af;
        text-align: center;
        margin-top: 8px;
    }

    /* 课程颜色样式 */
    .course-item.primary {
        background-color: rgba(79, 70, 229, 0.1);
        color: #4F46E5;
    }

    .course-item.secondary {
        background-color: rgba(16, 185, 129, 0.1);
        color: #10B981;
    }

    .course-item.accent {
        background-color: rgba(245, 158, 11, 0.1);
        color: #F59E0B;
    }

    .course-item.danger {
        background-color: rgba(239, 68, 68, 0.1);
        color: #EF4444;
    }

    /* 详情卡片 */
    .details-card {
        background-color: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        padding: 20px;
    }

    .no-course-details {
        text-align: center;
        padding: 40px 0;
        color: #6b7280;
    }

    .no-course-details i {
        font-size: 48px;
        margin-bottom: 16px;
    }

    .courses-list {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
    }

    .course-detail-card {
        border-left: 4px solid;
        border-radius: 6px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        padding: 16px;
        margin-top: 16px;
    }

    .course-detail-card.primary {
        border-left-color: #4F46E5;
    }

    .course-detail-card.secondary {
        border-left-color: #10B981;
    }

    .course-detail-card.accent {
        border-left-color: #F59E0B;
    }

    .course-detail-card.danger {
        border-left-color: #EF4444;
    }

    .course-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
    }

    .course-title {
        font-size: 18px;
        font-weight: 600;
        margin: 0;
    }

    .course-time {
        font-size: 12px;
        border-radius: 4px;
        padding: 2px 8px;
    }

    .course-detail-card.primary .course-time {
        background-color: rgba(79, 70, 229, 0.1);
        color: #4F46E5;
    }

    .course-detail-card.secondary .course-time {
        background-color: rgba(16, 185, 129, 0.1);
        color: #10B981;
    }

    .course-detail-card.accent .course-time {
        background-color: rgba(245, 158, 11, 0.1);
        color: #F59E0B;
    }

    .course-detail-card.danger .course-time {
        background-color: rgba(239, 68, 68, 0.1);
        color: #EF4444;
    }

    .course-stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-bottom: 12px;
    }

    .stat-block {
        display: flex;
        flex-direction: column;
    }

    .stat-small-label {
        font-size: 12px;
        color: #6b7280;
        margin: 0 0 4px 0;
    }

    .attended {
        color: #10B981;
    }

    .progress-bar {
        height: 10px;
        background-color: #e5e7eb;
        border-radius: 5px;
        margin-bottom: 4px;
        overflow: hidden;
    }

    .progress-fill {
        height: 100%;
        border-radius: 5px;
        transition: width 0.3s;
    }

    .course-detail-card.primary .progress-fill {
        background-color: #4F46E5;
    }

    .course-detail-card.secondary .progress-fill {
        background-color: #10B981;
    }

    .course-detail-card.accent .progress-fill {
        background-color: #F59E0B;
    }

    .course-detail-card.danger .progress-fill {
        background-color: #EF4444;
    }

    .rate-text {
        font-size: 12px;
        color: #6b7280;
        margin: 0;
    }

    /* 总计卡片 */
    .total-stats-card {
        background-color: #f9fafb;
        border-radius: 6px;
        padding: 16px;
    }

    .total-title {
        font-size: 16px;
        font-weight: 600;
        margin: 0 0 12px 0;
    }

    .total-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
    }

    /* 页脚 */
    .footer {
        background-color: #1f2937;
        color: white;
        padding: 16px 0;
        text-align: center;
        font-size: 14px;
        margin-top: auto;
    }

    /* 响应式样式 */
    @media (min-width: 768px) {
        .current-date {
            display: inline-block;
        }

        .stats-section {
            flex-direction: row;
        }

        .month-card {
            width: 30%;
        }

        .chart-card {
            width: 70%;
        }

        .calendar-day {
            height: 120px;
        }

        .courses-list {
            grid-template-columns: repeat(2, 1fr);
        }
    }

    @media (min-width: 1024px) {
        .calendar-day {
            height: 140px;
        }

        .header-title {
            font-size: 24px;
        }

        .section-title {
            font-size: 20px;
        }
    }
</style>