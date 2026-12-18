public class AnnotationOverride {
    interface TaskReader {
        String title();
    }

    static final class DemoReader implements TaskReader {
        @Override
        public String title() {
            return "Review Java";
        }
    }

    public static void main(String[] args) {
        TaskReader reader = new DemoReader();
        System.out.println(reader.title());
    }
}
