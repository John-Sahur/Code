let account = {
    username: "student01",
    password: "123456",
}
const btnLogin = document.getElementById("btnLogin");
if (btnLogin) {
    btnLogin.addEventListener("click", () => {
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        if (username === account.username && password === account.password) {
            alert("Đăng nhập thành công!");
        }
        else {
            alert("Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin.");
        }
    });

}
