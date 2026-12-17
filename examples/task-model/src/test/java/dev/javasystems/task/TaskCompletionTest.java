package dev.javasystems.task;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TaskCompletionTest {
    @Test
    void startsIncompleteAndCanBeCompleted() {
        Task task = new Task("Review Java");
        assertFalse(task.isComplete());

        task.markComplete();

        assertTrue(task.isComplete());
    }
}
