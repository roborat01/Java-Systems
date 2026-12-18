package dev.javasystems.quarkus;

import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.List;
import java.util.Optional;

@Path("/api/tasks")
@Produces(MediaType.APPLICATION_JSON)
public class TaskResource {
    private final List<Task> tasks;

    @Inject
    public TaskResource(@ConfigProperty(name = "comparison.task-title") Optional<String> sampleTitle) {
        tasks = sampleTitle.map(title -> List.of(new Task(1, title, false))).orElse(List.of());
    }

    @GET
    public List<Task> list() {
        return tasks;
    }

    public record Task(int id, String title, boolean complete) {
    }
}
