function compareTaskOrders() {
  type Task = { title: string; minutes: number };
  type TaskOrder = (left: Task, right: Task) => number;

  function showFirst(tasks: readonly Task[], compare: TaskOrder) {
    const first = tasks.reduce((best, task) => compare(task, best) < 0 ? task : best);
    console.log(first.title);
  }

  const tasks = [
    { title: 'Build sample', minutes: 30 },
    { title: 'Review notes', minutes: 10 },
  ];

  showFirst(tasks, (left, right) => left.title.localeCompare(right.title));
  showFirst(tasks, (left, right) => left.minutes - right.minutes);
}

compareTaskOrders();
