import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

public class RuntimeAnnotation {
    @Target(ElementType.METHOD)
    @Retention(RetentionPolicy.RUNTIME)
    @interface LessonLabel {
        String value();
    }

    @LessonLabel("Inventory")
    static void showInventory() {
        System.out.println("Opening inventory");
    }

    public static void main(String[] args) throws NoSuchMethodException {
        var method = RuntimeAnnotation.class.getDeclaredMethod("showInventory");
        var label = method.getAnnotation(LessonLabel.class);
        System.out.println("Lesson: " + label.value());
        showInventory();
    }
}
