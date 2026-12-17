package dev.javasystems.taskapi;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;

public final class TaskServer {
    private TaskServer() {
    }

    public static void main(String[] args) throws IOException {
        HttpServer server = start(new InetSocketAddress("localhost", 8080));
        Runtime.getRuntime().addShutdownHook(new Thread(() -> server.stop(0)));
        System.out.println("Task API available at http://localhost:8080/api/tasks");
    }

    static HttpServer start(InetSocketAddress address) throws IOException {
        HttpServer server = HttpServer.create(address, 0);
        server.createContext("/", new TaskHandler(new TaskStore()));
        server.start();
        return server;
    }
}
