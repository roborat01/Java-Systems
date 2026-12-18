public class EstimateInterpreter {
    interface Expression {
        int evaluate();
    }

    record Minutes(int value) implements Expression {
        public int evaluate() { return value; }
    }

    record Add(Expression left, Expression right) implements Expression {
        public int evaluate() { return left.evaluate() + right.evaluate(); }
    }

    public static void main(String[] args) {
        Expression estimate = new Add(new Minutes(15),
                new Add(new Minutes(10), new Minutes(20)));
        System.out.println("Estimated minutes: " + estimate.evaluate());
    }
}
