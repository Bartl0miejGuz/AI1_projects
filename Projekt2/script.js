class TodoApp {
  constructor() {
    this.lists = JSON.parse(localStorage.getItem('lists')) || {
      'Wszystkie': [],
      'Ważne': [],
      'Ukończone': []
    };
    this.currentList = 'Wszystkie';
    this.searchQuery = '';

    this.listContainer = document.getElementById('lists');
    this.taskList = document.getElementById('taskList');
    this.title = document.getElementById('currentListTitle');
    this.searchInput = document.getElementById('searchInput');

    this.bindUI();
    this.renderLists();
    this.renderTasks();
  }

  bindUI() {
    document.getElementById('addListBtn').addEventListener('click', () => this.addList());
    document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
    this.searchInput.addEventListener('input', e => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderTasks();
    });
  }

  addList() {
    const name = document.getElementById('newListName').value.trim();
    if (!name || this.lists[name]) return;
    this.lists[name] = [];
    this.save();
    document.getElementById('newListName').value = '';
    this.renderLists();
  }

  switchList(name) {
    this.currentList = name;
    this.renderLists();
    this.renderTasks();
  }

  addTask() {
    const text = document.getElementById('taskText').value.trim();
    const date = document.getElementById('taskDate').value;

    if (text.length < 3 || text.length > 255) {
      alert('Zadanie musi mieć od 3 do 255 znaków.');
      return;
    }

    const now = new Date();
    if (date && new Date(date) < now) {
      alert('Data musi być pusta lub w przyszłości.');
      return;
    }

    const task = { text, done: false, star: false, date };

    if (this.currentList !== 'Wszystkie') {
      this.lists[this.currentList].push(task);
    } else {
      this.lists['Wszystkie'].push(task);
    }

    this.save();
    document.getElementById('taskText').value = '';
    document.getElementById('taskDate').value = '';
    this.renderTasks();
  }

  toggleDone(listName, index) {
    const task = this.getTask(listName, index);
    task.done = !task.done;

    if (task.done) {
      if (!this.lists['Ukończone'].includes(task))
        this.lists['Ukończone'].push(task);
    } else {
      this.lists['Ukończone'] = this.lists['Ukończone'].filter(t => t.text !== task.text);
    }

    this.save();
    this.renderTasks();
  }

  toggleStar(listName, index) {
    const task = this.getTask(listName, index);
    if (!task) return;

    task.star = !task.star;

    if (task.star) {
      if (!this.lists['Ważne'].some(t => t.text === task.text)) {
        this.lists['Ważne'].push(task);
      }
    } else {
      this.lists['Ważne'] = this.lists['Ważne'].filter(t => t.text !== task.text);
    }

    this.save();
    this.renderTasks();
  }

  editTask(listName, index, newText) {
    const task = this.getTask(listName, index);
    if (!task) return;

    task.text = newText.trim();
    this.save();
    this.renderTasks();
  }

  removeTask(listName, index) {
    const list = this.lists[listName];
    if (!list) return;
    const task = list[index];

    Object.keys(this.lists).forEach(name => {
      if (this.lists[name]) {
        this.lists[name] = this.lists[name].filter(t => t.text !== task.text);
      }
    });

    this.save();
    this.renderTasks();
  }

  getTask(listName, index) {
    const list = this.lists[listName];
    return list && list[index];
  }

  save() {
    localStorage.setItem('lists', JSON.stringify(this.lists));
  }

  renderLists() {
    this.listContainer.innerHTML = '';
    Object.keys(this.lists).forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      li.className = (name === this.currentList) ? 'active' : '';
      li.addEventListener('click', () => this.switchList(name));
      this.listContainer.appendChild(li);
    });
  }

  renderTasks() {
    this.taskList.innerHTML = '';
    this.title.textContent = this.currentList;

    let tasks = [];
    if (this.currentList === 'Wszystkie') {
      Object.keys(this.lists).forEach(listName => {
        if (['Wszystkie', 'Ważne', 'Ukończone'].includes(listName)) return;
        tasks = tasks.concat(this.lists[listName]);
      });
    } else {
      tasks = this.lists[this.currentList] || [];
    }

    tasks = tasks.filter(t => t.text.toLowerCase().includes(this.searchQuery));

    tasks.forEach((task, i) => {
      const li = document.createElement('li');
      if (task.done) li.classList.add('done');

      const left = document.createElement('div');
      left.className = 'task-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.addEventListener('change', () => this.toggleDone(this.currentList, i));

      const info = document.createElement('div');
      info.className = 'task-info';

      const span = document.createElement('span');
      span.textContent = task.text;

      span.addEventListener('click', () => this.startEdit(this.currentList, i, span));

      const small = document.createElement('small');
      if (task.date) small.textContent = new Date(task.date).toLocaleString();

      info.append(span, small);
      left.append(checkbox, info);

      const star = document.createElement('span');
      star.className = 'star' + (task.star ? ' active' : '');
      star.innerHTML = '★';
      if (this.currentList !== 'Ukończone') {
        star.addEventListener('click', () => this.toggleStar(this.currentList, i));
      } else {
        star.style.opacity = '0.4';
        star.style.cursor = 'not-allowed';
      }

      const del = document.createElement('button');
      del.textContent = 'Usuń';
      del.addEventListener('click', () => this.removeTask(this.currentList, i));

      li.append(left, star, del);
      this.taskList.appendChild(li);
    });
  }

  startEdit(listName, index, spanElement) {
    const task = this.getTask(listName, index);
    if (!task || this.currentList === 'Ukończone') return;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.className = 'edit-input';

    spanElement.replaceWith(input);
    input.focus();

    const saveEdit = () => {
      const newText = input.value.trim();
      if (newText.length >= 3 && newText.length <= 255) {
        this.editTask(listName, index, newText);
      } else {
        alert('Tekst musi mieć 3-255 znaków.');
        this.renderTasks();
      }
    };

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') input.blur();
    });
  }
}

const app = new TodoApp();
