# Programming practice lab

Each exercise starts with a prediction. Write yours down before opening the worked example.

## Python · Which scores count?

Use [scores.csv](scores.csv) to sum scores by track. Trim track names, ignore case and accept integers from 0 through 10. Skip blank tracks and invalid scores. Count each rejected row once.

1. From this directory, run your own solution with Python 3.
2. Compare your output with [expected.txt](expected.txt). Run the reference solution with `python summarize.py`.
3. In a copy of the fixture, change the zero to 11. The totals should stay the same, but the skipped count should increase by one. This catches implementations that confuse zero with a missing value.

Read the [CSV validation walkthrough](https://www.alfidotech.com/blog/python-skills-test-practice.html) for a line-by-line example.

## Java · What does assignment copy?

```java
int[] first = {2, 4};
int[] second = first;
second[0] += 3;
System.out.println(first[0]);
```

Predict the output, then change the second line to `int[] second = first.clone();`. Both variables initially refer to one array, so the first run prints 5. The clone has independent storage and the second run prints 2. Try the [Java code questions](https://www.alfidotech.com/blog/java-quiz-for-beginners.html) for more tracing practice.

## SQL · Can two correct rows give the wrong total?

An order worth 30 has two items. A second order worth 30 has one. Joining orders to items produces three rows. Summing the repeated order totals gives 90 and summing distinct amounts gives 30. Neither recovers the correct revenue of 60.

Try grouping the items by order ID before joining. Use the [SQLite tables and reconciliation queries](https://www.alfidotech.com/blog/sql-sales-analysis.html) to test the same approach on a larger example.
