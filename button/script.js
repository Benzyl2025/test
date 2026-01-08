// 呼吸灯按钮JavaScript代码
document.addEventListener('DOMContentLoaded', function() {
    // 获取按钮包装器（包含按钮和文字）
    const buttonWrapper = document.querySelector('.button-wrapper');
    
    // 监听点击事件，实现页面跳转
    buttonWrapper.addEventListener('click', function() {
        // 这里可以替换为实际的跳转链接
        window.location.href = 'https://example.com/wiki-home';
    });
});