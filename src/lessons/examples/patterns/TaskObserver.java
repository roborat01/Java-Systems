import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

public class TaskObserver {
    static class Tasks {
        private final List<Consumer<String>> observers = new ArrayList<>();

        void subscribe(Consumer<String> observer) {
            observers.add(observer);
        }

        void complete(String title) {
            for (Consumer<String> observer : observers) {
                observer.accept(title);
            }
        }
    }

    public static void main(String[] args) {
        Tasks tasks = new Tasks();
        tasks.subscribe(title -> System.out.println("Log: completed " + title));
        tasks.subscribe(title -> System.out.println("UI: refreshed"));
        tasks.complete("Review Java");
    }
}
