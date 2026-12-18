public class DraftMemento {
    static class Draft {
        private String title;

        private record Snapshot(String title) {}

        void rename(String newTitle) { title = newTitle; }
        String title() { return title; }
        Snapshot save() { return new Snapshot(title); }
        void restore(Snapshot snapshot) { title = snapshot.title(); }
    }

    public static void main(String[] args) {
        Draft draft = new Draft();
        draft.rename("Review Java");
        var previous = draft.save();

        draft.rename("Learn Maven");
        System.out.println(draft.title());
        draft.restore(previous);
        System.out.println(draft.title());
    }
}
