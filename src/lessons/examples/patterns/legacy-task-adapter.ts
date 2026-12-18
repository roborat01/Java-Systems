function showAdaptedTask() {
  interface TaskReader {
    title(): string;
  }

  const legacy = {
    readTaskLabel: () => 'Review Java',
  };

  const adapter: TaskReader = {
    title: () => legacy.readTaskLabel(),
  };

  console.log(adapter.title());
}

showAdaptedTask();
