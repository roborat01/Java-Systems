public class TaskResponseDto {
    record StoredTask(int id, String owner, String title, boolean complete) {}

    record TaskResponse(int id, String title, boolean complete) {
        static TaskResponse from(StoredTask task) {
            return new TaskResponse(task.id(), task.title(), task.complete());
        }
    }

    public static void main(String[] args) {
        StoredTask task = new StoredTask(1, "learner", "Review Java", true);
        System.out.println(TaskResponse.from(task));
    }
}
