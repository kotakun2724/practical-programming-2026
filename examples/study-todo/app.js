const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#task-list');
const filter = document.querySelector('#filter');
const taskStatus = document.querySelector('#task-status');
const storageStatus = document.querySelector('#storage-status');
const storageKey = 'practical-programming-2026.study-todo';

function loadTasks() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) {
      return [];
    }

    const data = JSON.parse(saved);
    if (Array.isArray(data) && data.every(isTask)) {
      return data;
    }
  } catch {
    // 保存データにアクセスできない場合も、空のリストから始める。
  }

  storageStatus.textContent = '保存済みの学習リストを読み込めませんでした。';
  return [];
}

function isTask(task) {
  return task !== null && typeof task === 'object'
    && typeof task.text === 'string' && typeof task.done === 'boolean';
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageStatus.textContent = '';
  } catch {
    storageStatus.textContent = '保存できませんでした。再読み込みすると変更が失われます。';
  }
}

const tasks = loadTasks();

function renderTasks() {
  list.replaceChildren();
  let shown = 0;

  for (let index = 0; index < tasks.length; index += 1) {
    const task = tasks[index];
    if (filter.value === 'active' && task.done) {
      continue;
    }
    if (filter.value === 'done' && !task.done) {
      continue;
    }

    const item = document.createElement('li');
    item.className = 'task';
    item.classList.toggle('is-done', task.done);

    const label = document.createElement('label');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;

    const text = document.createElement('span');
    text.textContent = task.text;
    label.append(checkbox, text);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '削除';
    remove.setAttribute('aria-label', '削除: ' + task.text);

    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveTasks();

      if (filter.value === 'all') {
        item.classList.toggle('is-done', task.done);
      } else {
        renderTasks();
        filter.focus();
      }
    });

    remove.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
      input.focus();
    });

    item.append(label, remove);
    list.append(item);
    shown += 1;
  }

  taskStatus.textContent = '表示中: ' + shown + ' 件 / 全 ' + tasks.length + ' 件';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (text === '') {
    input.focus();
    return;
  }

  tasks.push({ text: text, done: false });
  saveTasks();
  filter.value = 'all';
  renderTasks();
  form.reset();
  input.focus();
});

filter.addEventListener('change', renderTasks);
renderTasks();
