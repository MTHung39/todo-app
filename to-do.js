const todoForm = document.getElementById("todoForm");
const taskInput = document.getElementById("taskInput");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
const btnClear = document.getElementById("btnClear");
const counter = document.getElementById("counter");
const stats = document.getElementById("stats");
const filterSelect = document.getElementById("filter");
const sortSelect = document.getElementById("sort");
const btnTheme =document.getElementById("btnTheme");

let tasks = JSON.parse(localStorage.getItem("tasks_v2")) || [];
let theme = localStorage.getItem("theme") || "light";

//áp dụng theme khi load
if (theme === "dark") {
    document.body.classList.add("dark");
    btnTheme.textContent = "Light mode";
}

//chuyển theme
btnTheme.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    theme = document.body.classList.contains("dark") ? "dark" : "light";
    localStorage.setItem("theme", theme);
    btnTheme.textContent = theme === "dark" ? "Light mode" : " Dark mode";
});

filterSelect.addEventListener("change", renderTasks);
sortSelect.addEventListener("change", renderTasks);
searchInput.addEventListener("input", renderTasks);

function saveTasks() {
    localStorage.setItem("tasks_v2", JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = "";

    //lọc theo trạng thái
    let filtered = tasks.filter(task => {
        if (filterSelect.value === "active") return !task.completed;
        if (filterSelect.value === "completed") return task.completed;
        return true;
    });

    //lọc theo từ khóa tìm kiếm
    const keyword = searchInput.value.toLowerCase().trim();
    if (keyword) {
        filtered = filtered.filter(task => task.name.toLowerCase().includes(keyword));
    }
    
    //sort
    filtered.sort((a, b) => {
        //ưu tiên luôn lên đầu
        if (a.priority !== b.priority) return b.priority - a.priority;

        //còn lại sắp xếp theo lựa chọn người dùng
        if (sortSelect.value === "newest") return b.id - a.id;
        if (sortSelect.value === "oldest") return a.id - b.id;
        if (sortSelect.value === "az") return a.name.localeCompare(b.name);
        if (sortSelect.value === "za") return b.name.localeCompare(a.name);
        return 0; //mặc định giữ nguyên thứ tự
    })

    //hiển thị danh sách
    filtered.forEach(task => {
        const li = document.createElement("li");
        li.dataset.id = task.id;
        li.classList.toggle("priority", task.priority);
        li.innerHTML = `<span class="${task.completed ? 'done' : ''}">
            ${task.name}
            <small class="date">(${task.createdAt})</small>
            </span>
            <div class="actions">
                <button class="btnEdit">✏️</button>
                <button class="btnPriority">${task.priority ? "⭐" : "☆"}</button>
                <button class="btnXoa">❌</button>
            </div>`;
            
        taskList.appendChild(li);
    });

    saveTasks();
    updateCounter();
    updateStats();
}

function updateCounter() {
    const left = tasks.filter(t => !t.completed).length;
    counter.textContent = `Còn ${left} công việc chưa xong.`;
}

function updateStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const active = total - done;
    stats.textContent = `Tổng: ${total} | Hoàn thành: ${done} | Chưa xong: ${active}`;
}

//thêm công việc
todoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = taskInput.value.trim();
    if (val.length < 3) {
        alert("Nội dung công việc phải có ít nhất 3 ký tự!");
        return false;
    }

    const now = new Date();
    const createdAt = `${now.getHours()}:${now.getMinutes().toString().padStart(2, "0")} - ${now.getDate()}/${now.getMonth()+1}`;

    tasks.push({
        id: Date.now(),
        name: val,
        completed: false,
        createdAt: createdAt,
        priority: false
    });

    saveTasks();
    renderTasks();
    taskInput.value = "";
})

//xử lý click: hoàn thành, xóa, chỉnh sửa, ưu tiên
taskList.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;

    const id = parseInt(li.dataset.id);
    const index = tasks.findIndex(t => t.id === id);
    const task = tasks[index];

    //xóa
    if (e.target.classList.contains("btnXoa")) {
        tasks.splice(index, 1);
    }
    //ưu tiên
    else if (e.target.classList.contains("btnPriority")) {
        task.priority = !task.priority;
    }
    //chỉnh sửa
    else if (e.target.classList.contains("btnEdit")) {
        const newName = prompt("Nhập nội dung mới: ", task.name);
        if (newName && newName.trim().length >= 3) {
            task.name = newName.trim();
        }
    }
    //toggle hoàn thành
    else {
        tasks[index].completed = !tasks[index].completed;
    }

    saveTasks();
    renderTasks();
});

//xóa tất cả
btnClear.addEventListener("click", () => {
    if (!confirm("Bạn có chắc muốn xóa hết công việc?")) return;
    tasks = [];
    saveTasks();
    renderTasks();
});

renderTasks();