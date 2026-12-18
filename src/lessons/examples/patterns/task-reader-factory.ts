function showTaskReaders() {
  type Source = 'mock' | 'demo';
  interface TaskReader {
    firstTitle(): string;
  }

  function createReader(source: Source): TaskReader {
    switch (source) {
      case 'mock':
        return { firstTitle: () => 'Sample task' };
      case 'demo':
        return { firstTitle: () => 'Review Java' };
    }
  }

  console.log(createReader('mock').firstTitle());
  console.log(createReader('demo').firstTitle());
}

showTaskReaders();
