public class BookingMediator {
    static class SlotPicker {
        private String selected;

        String selected() { return selected; }
        void select(String slot) { selected = slot; }
    }

    static class ConfirmButton {
        private boolean enabled;

        void setEnabled(boolean enabled) { this.enabled = enabled; }
        boolean enabled() { return enabled; }
    }

    record BookingForm(SlotPicker picker, ConfirmButton button) {
        void slotSelected(String slot) {
            picker.select(slot);
            button.setEnabled(picker.selected() != null);
        }
    }

    public static void main(String[] args) {
        var button = new ConfirmButton();
        var form = new BookingForm(new SlotPicker(), button);
        System.out.println("Confirm enabled: " + button.enabled());
        form.slotSelected("10:00");
        System.out.println("Confirm enabled: " + button.enabled());
    }
}
