public class TaskBuilder {
    record Task(String title, boolean urgent, String assignee) {
        static class Builder {
            private final String title;
            private boolean urgent;
            private String assignee = "unassigned";

            Builder(String title) {
                this.title = title;
            }

            Builder urgent() {
                urgent = true;
                return this;
            }

            Builder assignedTo(String name) {
                assignee = name;
                return this;
            }

            Task build() {
                return new Task(title, urgent, assignee);
            }
        }
    }

    public static void main(String[] args) {
        Task task = new Task.Builder("Review Java")
                .urgent()
                .assignedTo("Maya")
                .build();
        System.out.println(task);
    }
}
