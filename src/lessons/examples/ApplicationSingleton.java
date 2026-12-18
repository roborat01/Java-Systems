public class ApplicationSingleton {
    public static void main(String[] args) {
        Settings first = Settings.INSTANCE;
        Settings second = Settings.INSTANCE;
        System.out.println(first == second);
        System.out.println(first.projectName());
    }

    enum Settings {
        INSTANCE;

        String projectName() {
            return "Java Systems";
        }
    }
}
