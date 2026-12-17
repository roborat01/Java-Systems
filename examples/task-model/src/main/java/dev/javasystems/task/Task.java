package dev.javasystems.task;

public final class Task {
    private final String title;
    private boolean complete;

    public Task(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("A task title is required.");
        }

        this.title = title.strip();
    }

    public String title() {
        return title;
    }

    public boolean isComplete() {
        return complete;
    }

    public void markComplete() {
        complete = true;
    }
}
