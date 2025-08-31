// Initialize with Personal and Work lists by default (if not in localStorage)
let lists = JSON.parse(localStorage.getItem('todoLists')) || [
  { id: 'personal', name: 'Personal' },
  { id: 'work', name: 'Work' }
];
let tasks = JSON.parse(localStorage.getItem('todoTasks')) || [];

// DOM refs
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const listSelect = document.getElementById('listSelect');
const taskListDiv = document.getElementById('task-list');
const listInput = document.getElementById('listInput');
const addListBtn = document.getElementById('addListBtn');

// Utils
function save() {
  localStorage.setItem('todoLists', JSON.stringify(lists));
  localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

function renderLists() {
  listSelect.innerHTML = '';
  lists.forEach(list => {
    let opt = document.createElement('option');
    opt.value = list.id;
    opt.textContent = list.name;
    listSelect.appendChild(opt);
  });
}

function renderTasks() {
  taskListDiv.innerHTML = '';
  lists.forEach(list => {
    let title = document.createElement('div');
    title.className = 'list-title';
    title.textContent = list.name;
    taskListDiv.appendChild(title);

    let listTasks = tasks.filter(t => t.listId === list.id);
    if (listTasks.length === 0) {
      let emptyMsg = document.createElement('div');
      emptyMsg.textContent = 'No tasks.';
      emptyMsg.style.color = '#b99393';
      emptyMsg.style.marginBottom = '0.6rem';
      taskListDiv.appendChild(emptyMsg);
    } else {
      listTasks.forEach(task => {
        let item = document.createElement('div');
        item.className = 'task-item';
        if (task.completed) item.classList.add('completed');
        if (task.editing) item.classList.add('edit-mode');

        let details = document.createElement('div');
        details.className = 'task-details';

        let mainText = document.createElement('span');
        mainText.textContent = task.text;
        if ((task.date && new Date(task.date) < new Date()) && !task.completed) mainText.classList.add('overdue');
        details.appendChild(mainText);

        let dateSpan = document.createElement('span');
        dateSpan.className = 'task-date';
        if (task.date) {
          let d = new Date(task.date);
          dateSpan.textContent = 'Due: ' + d.toLocaleString();
        } else {
          dateSpan.textContent = '';
        }
        details.appendChild(dateSpan);

        let actions = document.createElement('div');
        actions.className = 'task-actions';

        // Complete
        let checkBtn = document.createElement('button');
        checkBtn.className = 'btn-action';
        checkBtn.innerHTML = task.completed ? '✅' : '☑️';
        checkBtn.title = 'Mark completed';
        checkBtn.onclick = () => {
          task.completed = !task.completed;
          task.editing = false;
          save();
          renderTasks();
        };
        actions.appendChild(checkBtn);

        // Edit
        let editBtn = document.createElement('button');
        editBtn.className = 'btn-action';
        editBtn.innerHTML = task.editing ? '💾' : '✏️';
        editBtn.title = task.editing ? 'Save' : 'Edit';
        editBtn.onclick = () => {
          if (!task.editing) {
            task.editing = true;
            renderTasks();
            setTimeout(() => {
              let editField = item.querySelector('.edit-input');
              if (editField) editField.focus();
            }, 100);
          } else {
            let editField = item.querySelector('.edit-input');
            let newText = editField.value.trim();
            if (newText !== "") {
              task.text = newText;
              task.editing = false;
              save();
              renderTasks();
            }
          }
        };
        actions.appendChild(editBtn);

        // Remove
        let delBtn = document.createElement('button');
        delBtn.className = 'btn-action';
        delBtn.innerHTML = '🗑️';
        delBtn.title = 'Delete';
        delBtn.onclick = () => {
          tasks = tasks.filter(t => t.id !== task.id);
          save();
          renderTasks();
        };
        actions.appendChild(delBtn);

        // If editing, replace mainText with input
        if (task.editing) {
          let editInput = document.createElement('input');
          editInput.type = 'text';
          editInput.value = task.text;
          editInput.className = 'edit-input';
          editInput.style.fontSize = '1.04rem';
          editInput.onkeydown = e => {
            if (e.key === 'Enter') editBtn.click();
          };
          details.replaceChild(editInput, mainText);
        }

        item.appendChild(details);
        item.appendChild(actions);
        taskListDiv.appendChild(item);
      });
    }
  });
}

// Add Task
taskForm.onsubmit = (e) => {
  e.preventDefault();
  let text = taskInput.value.trim(),
      listId = listSelect.value,
      date = dateInput.value ? new Date(dateInput.value).toISOString() : '';
  if (!text) {
    alert('Please enter a task description!'); return;
  }
  tasks.push({
    id: Date.now().toString() + Math.random(),
    text, completed: false, listId, date, editing: false
  });
  taskInput.value = '';
  dateInput.value = '';
  save();
  renderTasks();
};

// Add List
addListBtn.onclick = () => {
  let name = listInput.value.trim();
  if (!name) { alert('Enter a list name!'); return; }
  let id = name.toLowerCase().replace(/[^a-z0-9]/g, '') + Date.now();
  lists.push({ id, name });
  save();
  renderLists();
  renderTasks();
  listInput.value = '';
  listSelect.value = id;
};

// Init
renderLists();
renderTasks();
