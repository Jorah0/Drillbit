// SQL interview problems (SQLite dialect). Each test runs `setup` in a fresh in-memory database, then your query;
// rows are compared order-insensitively unless `ordered`. Numbers are compared rounded to 2 decimals.
(() => {
const q = (id, title, difficulty, topic, rest) => ({ id, title, difficulty, topic, langs: ['sql'], ...rest });
const EMP = rows => `CREATE TABLE Employee (id INTEGER PRIMARY KEY, name TEXT, salary INTEGER, departmentId INTEGER, managerId INTEGER);
CREATE TABLE Department (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO Department VALUES (1, 'IT'), (2, 'Sales');
INSERT INTO Employee VALUES ${rows};`;
const SCHEMA_EMP = `<pre>Employee(id, name, salary, departmentId, managerId)\nDepartment(id, name)</pre>`;

Practice.add(
q('sql-high-earners', 'High Earners', 'Easy', 'Filtering', {
  description: `${SCHEMA_EMP}Return the <code>name</code> of every employee earning more than 50000.`,
  hints: ['A plain WHERE clause.'],
  approach: `<code>SELECT name FROM Employee WHERE salary &gt; 50000</code>.`,
  columns: ['name'],
  tests: [
    { name: 'mixed salaries', setup: EMP(`(1,'Ann',60000,1,NULL),(2,'Bob',50000,1,1),(3,'Cid',70000,2,1)`), rows: [['Ann'], ['Cid']] },
    { name: 'nobody qualifies', setup: EMP(`(1,'Ann',100,1,NULL)`), rows: [] },
  ],
  solutions: { sql: `SELECT name FROM Employee WHERE salary > 50000;` },
}),
q('sql-customers-never-order', 'Customers Who Never Order', 'Easy', 'Joins', {
  description: `<pre>Customers(id, name)\nOrders(id, customerId)</pre>Return the <code>name</code> of every customer with no orders.`,
  hints: ['LEFT JOIN and keep rows where the right side is NULL — or NOT EXISTS.'],
  approach: `Anti-join: <code>LEFT JOIN Orders o ON o.customerId = c.id WHERE o.id IS NULL</code>. Avoid <code>NOT IN</code> on a nullable column (one NULL makes it return nothing).`,
  columns: ['name'],
  tests: [
    { name: 'two never ordered', setup: `CREATE TABLE Customers (id INTEGER, name TEXT); CREATE TABLE Orders (id INTEGER, customerId INTEGER);
INSERT INTO Customers VALUES (1,'Joe'),(2,'Henry'),(3,'Sam'),(4,'Max'); INSERT INTO Orders VALUES (1,3),(2,1);`, rows: [['Henry'], ['Max']] },
    { name: 'a NULL customerId in Orders', setup: `CREATE TABLE Customers (id INTEGER, name TEXT); CREATE TABLE Orders (id INTEGER, customerId INTEGER);
INSERT INTO Customers VALUES (1,'Joe'),(2,'Ann'); INSERT INTO Orders VALUES (1,1),(2,NULL);`, rows: [['Ann']] },
  ],
  solutions: { sql: `SELECT c.name
FROM Customers c
LEFT JOIN Orders o ON o.customerId = c.id
WHERE o.id IS NULL;` },
}),
q('sql-duplicate-emails', 'Duplicate Emails', 'Easy', 'Aggregation', {
  description: `<pre>Person(id, email)</pre>Return every <code>email</code> that appears more than once (each listed once).`,
  hints: ['GROUP BY email, then filter groups with HAVING.'],
  approach: `<code>GROUP BY email HAVING COUNT(*) &gt; 1</code>. WHERE filters rows before grouping; HAVING filters groups after.`,
  columns: ['email'],
  tests: [
    { name: 'one duplicate', setup: `CREATE TABLE Person (id INTEGER, email TEXT); INSERT INTO Person VALUES (1,'a@b.com'),(2,'c@d.com'),(3,'a@b.com');`, rows: [['a@b.com']] },
    { name: 'triplicate counted once', setup: `CREATE TABLE Person (id INTEGER, email TEXT); INSERT INTO Person VALUES (1,'x'),(2,'x'),(3,'x'),(4,'y');`, rows: [['x']] },
  ],
  solutions: { sql: `SELECT email FROM Person GROUP BY email HAVING COUNT(*) > 1;` },
}),
q('sql-second-highest-salary', 'Second Highest Salary', 'Medium', 'Subqueries', {
  description: `${SCHEMA_EMP}Return one row with column <code>SecondHighestSalary</code>: the second highest <b>distinct</b> salary, or <code>NULL</code> if there is none.`,
  hints: ['ORDER BY salary DESC LIMIT 1 OFFSET 1 on DISTINCT salaries.', 'Wrap it in a scalar subquery so "no row" becomes NULL.'],
  approach: `<code>SELECT (SELECT DISTINCT salary ... LIMIT 1 OFFSET 1) AS SecondHighestSalary</code> — the outer SELECT always yields exactly one row.`,
  columns: ['SecondHighestSalary'],
  tests: [
    { name: 'normal case', setup: EMP(`(1,'A',100,1,NULL),(2,'B',200,1,NULL),(3,'C',300,1,NULL)`), rows: [[200]] },
    { name: 'ties at the top', setup: EMP(`(1,'A',300,1,NULL),(2,'B',300,1,NULL),(3,'C',100,1,NULL)`), rows: [[100]] },
    { name: 'only one distinct salary → NULL', setup: EMP(`(1,'A',100,1,NULL),(2,'B',100,1,NULL)`), rows: [[null]] },
  ],
  solutions: { sql: `SELECT (
  SELECT DISTINCT salary FROM Employee ORDER BY salary DESC LIMIT 1 OFFSET 1
) AS SecondHighestSalary;` },
}),
q('sql-earning-more-than-manager', 'Employees Earning More Than Their Managers', 'Easy', 'Joins', {
  description: `${SCHEMA_EMP}Return the <code>name</code> of every employee whose salary is higher than their manager's.`,
  hints: ['Join Employee to itself: e.managerId = m.id.'],
  approach: `Self-join with two aliases. Employees without a manager drop out of the inner join automatically.`,
  columns: ['name'],
  tests: [
    { name: 'one employee out-earns the boss', setup: EMP(`(1,'Joe',70000,1,3),(2,'Henry',80000,1,4),(3,'Sam',60000,1,NULL),(4,'Max',90000,1,NULL)`), rows: [['Joe']] },
    { name: 'equal pay does not count', setup: EMP(`(1,'Boss',100,1,NULL),(2,'Peer',100,1,1)`), rows: [] },
  ],
  solutions: { sql: `SELECT e.name
FROM Employee e
JOIN Employee m ON e.managerId = m.id
WHERE e.salary > m.salary;` },
}),
q('sql-department-highest-salary', 'Department Highest Salary', 'Medium', 'Window Functions', {
  description: `${SCHEMA_EMP}For each department return <code>Department</code>, <code>Employee</code>, <code>Salary</code> for the employee(s) with the highest salary — include everyone tied for the top.`,
  hints: ['Compare to MAX(salary) per department (correlated subquery or a join to a grouped subquery).', 'Or RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) = 1.'],
  approach: `Window function: <code>RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC)</code>, keep rank 1. Ties share rank 1.`,
  columns: ['Department', 'Employee', 'Salary'],
  tests: [
    { name: 'tie in IT', setup: EMP(`(1,'Joe',70000,1,NULL),(2,'Jim',90000,1,NULL),(3,'Henry',80000,2,NULL),(4,'Sam',60000,2,NULL),(5,'Max',90000,1,NULL)`),
      rows: [['IT', 'Jim', 90000], ['IT', 'Max', 90000], ['Sales', 'Henry', 80000]] },
  ],
  solutions: { sql: `SELECT d.name AS Department, r.name AS Employee, r.salary AS Salary
FROM (
  SELECT name, salary, departmentId,
         RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) AS rnk
  FROM Employee
) r
JOIN Department d ON d.id = r.departmentId
WHERE r.rnk = 1;` },
}),
q('sql-department-top-three', 'Department Top Three Salaries', 'Hard', 'Window Functions', {
  description: `${SCHEMA_EMP}Return <code>Department</code>, <code>Employee</code>, <code>Salary</code> for employees whose salary is among the top three <b>distinct</b> salaries of their department.`,
  hints: ['"Top three distinct salaries" means DENSE_RANK, not RANK or ROW_NUMBER.'],
  approach: `<code>DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) &lt;= 3</code>. Know the difference: ROW_NUMBER 1,2,3,4 · RANK 1,1,3 · DENSE_RANK 1,1,2.`,
  columns: ['Department', 'Employee', 'Salary'],
  tests: [
    { name: 'ties within the top three', setup: EMP(`(1,'Joe',85000,1,NULL),(2,'Henry',80000,2,NULL),(3,'Sam',60000,2,NULL),(4,'Max',90000,1,NULL),(5,'Janet',69000,1,NULL),(6,'Randy',85000,1,NULL),(7,'Will',70000,1,NULL)`),
      rows: [['IT', 'Max', 90000], ['IT', 'Joe', 85000], ['IT', 'Randy', 85000], ['IT', 'Will', 70000], ['Sales', 'Henry', 80000], ['Sales', 'Sam', 60000]] },
  ],
  solutions: { sql: `SELECT d.name AS Department, r.name AS Employee, r.salary AS Salary
FROM (
  SELECT name, salary, departmentId,
         DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) AS rnk
  FROM Employee
) r
JOIN Department d ON d.id = r.departmentId
WHERE r.rnk <= 3;` },
}),
q('sql-rank-scores', 'Rank Scores', 'Medium', 'Window Functions', {
  description: `<pre>Scores(id, score)</pre>Return <code>score</code> and <code>rank</code>, ordered by score descending. Equal scores share a rank and there are no gaps after ties.`,
  hints: ['DENSE_RANK() OVER (ORDER BY score DESC).', 'rank is also a function name — quote the alias: AS "rank".'],
  approach: `<code>DENSE_RANK()</code> over the whole table, then <code>ORDER BY score DESC</code> (the window's ORDER BY does not order the output).`,
  columns: ['score', 'rank'], ordered: true,
  tests: [
    { name: 'ties', setup: `CREATE TABLE Scores (id INTEGER, score REAL); INSERT INTO Scores VALUES (1,3.5),(2,3.65),(3,4.0),(4,3.85),(5,4.0),(6,3.65);`,
      rows: [[4.0, 1], [4.0, 1], [3.85, 2], [3.65, 3], [3.65, 3], [3.5, 4]] },
  ],
  solutions: { sql: `SELECT score, DENSE_RANK() OVER (ORDER BY score DESC) AS "rank"
FROM Scores
ORDER BY score DESC;` },
}),
q('sql-consecutive-numbers', 'Consecutive Numbers', 'Medium', 'Window Functions', {
  description: `<pre>Logs(id, num)</pre><code>id</code> is consecutive. Return every <code>num</code> (as <code>ConsecutiveNums</code>, listed once) that appears at least three times in a row.`,
  hints: ['LAG(num, 1) and LAG(num, 2) look at the two previous rows.', 'Self-joining on id = id + 1 also works.'],
  approach: `Compare each row with the two before it using <code>LAG</code>, then <code>SELECT DISTINCT</code>.`,
  columns: ['ConsecutiveNums'],
  tests: [
    { name: 'one run of three', setup: `CREATE TABLE Logs (id INTEGER, num INTEGER); INSERT INTO Logs VALUES (1,1),(2,1),(3,1),(4,2),(5,1),(6,2),(7,2);`, rows: [[1]] },
    { name: 'long run listed once', setup: `CREATE TABLE Logs (id INTEGER, num INTEGER); INSERT INTO Logs VALUES (1,7),(2,7),(3,7),(4,7),(5,3),(6,3),(7,3);`, rows: [[7], [3]] },
  ],
  solutions: { sql: `SELECT DISTINCT num AS ConsecutiveNums
FROM (
  SELECT num, LAG(num, 1) OVER (ORDER BY id) AS p1, LAG(num, 2) OVER (ORDER BY id) AS p2
  FROM Logs
)
WHERE num = p1 AND num = p2;` },
}),
q('sql-rising-temperature', 'Rising Temperature', 'Easy', 'Dates', {
  description: `<pre>Weather(id, recordDate 'YYYY-MM-DD', temperature)</pre>Return the <code>id</code> of every day warmer than the <b>previous calendar day</b> (a missing day breaks the comparison).`,
  hints: ["SQLite: date(recordDate, '-1 day') gives the previous day as text.", 'Self-join today with yesterday.'],
  approach: `Self-join on <code>w2.recordDate = date(w1.recordDate, '-1 day')</code>. Using LAG would wrongly compare across gaps.`,
  columns: ['id'],
  tests: [
    { name: 'consecutive days', setup: `CREATE TABLE Weather (id INTEGER, recordDate TEXT, temperature INTEGER); INSERT INTO Weather VALUES (1,'2015-01-01',10),(2,'2015-01-02',25),(3,'2015-01-03',20),(4,'2015-01-04',30);`, rows: [[2], [4]] },
    { name: 'gap in dates', setup: `CREATE TABLE Weather (id INTEGER, recordDate TEXT, temperature INTEGER); INSERT INTO Weather VALUES (1,'2020-03-01',5),(2,'2020-03-03',9);`, rows: [] },
  ],
  solutions: { sql: `SELECT w1.id
FROM Weather w1
JOIN Weather w2 ON w2.recordDate = date(w1.recordDate, '-1 day')
WHERE w1.temperature > w2.temperature;` },
}),
q('sql-running-total', 'Running Total', 'Easy', 'Window Functions', {
  description: `<pre>Sales(day 'YYYY-MM-DD', amount)</pre>Return <code>day</code>, <code>amount</code> and <code>running_total</code> (sum of amounts up to and including that day), ordered by day.`,
  hints: ['SUM(amount) OVER (ORDER BY day).'],
  approach: `Aggregate window with an ORDER BY: the default frame runs from the first row to the current one.`,
  columns: ['day', 'amount', 'running_total'], ordered: true,
  tests: [
    { name: 'three days', setup: `CREATE TABLE Sales (day TEXT, amount INTEGER); INSERT INTO Sales VALUES ('2024-01-02',5),('2024-01-01',10),('2024-01-03',7);`,
      rows: [['2024-01-01', 10, 10], ['2024-01-02', 5, 15], ['2024-01-03', 7, 22]] },
  ],
  solutions: { sql: `SELECT day, amount, SUM(amount) OVER (ORDER BY day) AS running_total
FROM Sales
ORDER BY day;` },
}),
q('sql-pivot-case', 'Pivot with CASE', 'Medium', 'Aggregation', {
  description: `<pre>Scores(student, subject, score)</pre>Pivot into one row per <code>student</code> with columns <code>math</code> and <code>science</code> (NULL when missing), ordered by student.`,
  hints: ['Conditional aggregation: MAX(CASE WHEN subject = ... THEN score END).'],
  approach: `<code>GROUP BY student</code> + one <code>MAX(CASE ...)</code> per output column — the portable way to pivot.`,
  columns: ['student', 'math', 'science'], ordered: true,
  tests: [
    { name: 'missing subject', setup: `CREATE TABLE Scores (student TEXT, subject TEXT, score INTEGER); INSERT INTO Scores VALUES ('amy','math',90),('amy','science',80),('bob','math',70);`,
      rows: [['amy', 90, 80], ['bob', 70, null]] },
  ],
  solutions: { sql: `SELECT student,
       MAX(CASE WHEN subject = 'math' THEN score END) AS math,
       MAX(CASE WHEN subject = 'science' THEN score END) AS science
FROM Scores
GROUP BY student
ORDER BY student;` },
}),
q('sql-orders-per-customer', 'Orders per Customer (Including Zero)', 'Easy', 'Joins', {
  description: `<pre>Customers(id, name)\nOrders(id, customerId)</pre>Return <code>name</code> and <code>orders</code> (number of orders) for <b>every</b> customer, including those with none.`,
  hints: ['LEFT JOIN, then COUNT a column from the right table — COUNT(*) would count 1 for customers with no orders.'],
  approach: `<code>LEFT JOIN</code> + <code>COUNT(o.id)</code> (NULLs are not counted) + <code>GROUP BY c.id</code>.`,
  columns: ['name', 'orders'],
  tests: [
    { name: 'zero and many', setup: `CREATE TABLE Customers (id INTEGER, name TEXT); CREATE TABLE Orders (id INTEGER, customerId INTEGER);
INSERT INTO Customers VALUES (1,'Ann'),(2,'Ben'),(3,'Cy'); INSERT INTO Orders VALUES (1,1),(2,1),(3,3);`, rows: [['Ann', 2], ['Ben', 0], ['Cy', 1]] },
  ],
  solutions: { sql: `SELECT c.name, COUNT(o.id) AS orders
FROM Customers c
LEFT JOIN Orders o ON o.customerId = c.id
GROUP BY c.id, c.name;` },
}),
q('sql-top-products-revenue', 'Top 3 Products by Revenue', 'Easy', 'Aggregation', {
  description: `<pre>Products(id, name, price)\nOrderItems(orderId, productId, quantity)</pre>Return <code>name</code> and <code>revenue</code> (price × quantity summed) of the three highest-revenue products, highest first (ties by name).`,
  hints: ['JOIN, GROUP BY product, ORDER BY revenue DESC, name, LIMIT 3.'],
  approach: `Join → aggregate → sort → <code>LIMIT</code>. ORDER BY may use the alias <code>revenue</code>.`,
  columns: ['name', 'revenue'], ordered: true,
  tests: [
    { name: 'four products', setup: `CREATE TABLE Products (id INTEGER, name TEXT, price INTEGER); CREATE TABLE OrderItems (orderId INTEGER, productId INTEGER, quantity INTEGER);
INSERT INTO Products VALUES (1,'pen',2),(2,'book',15),(3,'lamp',40),(4,'mug',8);
INSERT INTO OrderItems VALUES (1,1,10),(1,2,2),(2,3,1),(3,4,5),(4,2,1);`, rows: [['book', 45], ['lamp', 40], ['mug', 40]] },
  ],
  solutions: { sql: `SELECT p.name, SUM(p.price * oi.quantity) AS revenue
FROM OrderItems oi
JOIN Products p ON p.id = oi.productId
GROUP BY p.id, p.name
ORDER BY revenue DESC, p.name
LIMIT 3;` },
}),
q('sql-longest-login-streak', 'Longest Login Streak (Gaps and Islands)', 'Hard', 'Window Functions', {
  description: `<pre>Logins(user_id, login_date 'YYYY-MM-DD')</pre>A user may log in several times a day. Return <code>user_id</code> and <code>streak</code>: the longest run of consecutive days with at least one login.`,
  hints: ['De-duplicate to one row per (user, day) first.', 'Within a run of consecutive days, day − ROW_NUMBER() is constant: group by it.'],
  approach: `"Gaps and islands": <code>julianday(day) - ROW_NUMBER() OVER (PARTITION BY user ORDER BY day)</code> labels each island; count per island, then MAX per user.`,
  columns: ['user_id', 'streak'],
  tests: [
    { name: 'duplicates and gaps', setup: `CREATE TABLE Logins (user_id INTEGER, login_date TEXT);
INSERT INTO Logins VALUES (1,'2024-01-01'),(1,'2024-01-02'),(1,'2024-01-02'),(1,'2024-01-03'),(1,'2024-01-05'),(2,'2024-01-10'),(2,'2024-01-12'),(2,'2024-01-13');`,
      rows: [[1, 3], [2, 2]] },
  ],
  solutions: { sql: `WITH days AS (
  SELECT DISTINCT user_id, login_date FROM Logins
), islands AS (
  SELECT user_id,
         julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM days
)
SELECT user_id, MAX(cnt) AS streak
FROM (SELECT user_id, grp, COUNT(*) AS cnt FROM islands GROUP BY user_id, grp)
GROUP BY user_id;` },
}),
q('sql-immediate-delivery', 'Immediate Delivery Percentage', 'Easy', 'Aggregation', {
  description: `<pre>Delivery(id, order_date, preferred_date)</pre>An order is immediate if both dates are equal. Return one column <code>immediate_percentage</code>: the percentage of immediate orders, rounded to 2 decimals.`,
  hints: ['In SQLite a comparison is 0 or 1, so SUM(a = b) counts matches.', 'Multiply by 100.0 to avoid integer division.'],
  approach: `<code>ROUND(100.0 * SUM(order_date = preferred_date) / COUNT(*), 2)</code>. Integer division (100 * 1 / 3 = 33) is the classic bug.`,
  columns: ['immediate_percentage'],
  tests: [
    { name: 'two of six', setup: `CREATE TABLE Delivery (id INTEGER, order_date TEXT, preferred_date TEXT);
INSERT INTO Delivery VALUES (1,'2019-08-01','2019-08-02'),(2,'2019-08-02','2019-08-02'),(3,'2019-08-11','2019-08-11'),(4,'2019-08-24','2019-08-26'),(5,'2019-08-21','2019-08-22'),(6,'2019-08-11','2019-08-13');`,
      rows: [[33.33]] },
  ],
  solutions: { sql: `SELECT ROUND(100.0 * SUM(order_date = preferred_date) / COUNT(*), 2) AS immediate_percentage
FROM Delivery;` },
}),
q('sql-top-product-per-category', 'Best Seller per Category', 'Medium', 'Window Functions', {
  description: `<pre>Products(name, category, units_sold)</pre>Return <code>category</code> and <code>name</code> of exactly one best-selling product per category (ties broken by name, A→Z).`,
  hints: ['ROW_NUMBER() always gives distinct numbers — perfect for "exactly one per group".'],
  approach: `<code>ROW_NUMBER() OVER (PARTITION BY category ORDER BY units_sold DESC, name)</code> = 1. Use RANK instead if every tied winner should appear.`,
  columns: ['category', 'name'],
  tests: [
    { name: 'tie broken by name', setup: `CREATE TABLE Products (name TEXT, category TEXT, units_sold INTEGER);
INSERT INTO Products VALUES ('kiwi','fruit',30),('apple','fruit',30),('pear','fruit',10),('saw','tools',5),('drill','tools',9);`,
      rows: [['fruit', 'apple'], ['tools', 'drill']] },
  ],
  solutions: { sql: `SELECT category, name
FROM (
  SELECT category, name,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY units_sold DESC, name) AS rn
  FROM Products
)
WHERE rn = 1;` },
}),
q('sql-managers-with-reports', 'Managers with at Least Two Reports', 'Medium', 'Aggregation', {
  description: `${SCHEMA_EMP}Return the <code>name</code> of every manager with at least two direct reports.`,
  hints: ['Group the employees by managerId, keep groups with COUNT(*) >= 2, then join back to get names.'],
  approach: `Aggregate in a subquery (or <code>IN (SELECT managerId ... HAVING COUNT(*) &gt;= 2)</code>), then join for the name.`,
  columns: ['name'],
  tests: [
    { name: 'one qualifying manager', setup: EMP(`(1,'Boss',9,1,NULL),(2,'A',1,1,1),(3,'B',1,1,1),(4,'Lead',5,1,1),(5,'C',1,1,4)`), rows: [['Boss']] },
  ],
  solutions: { sql: `SELECT m.name
FROM Employee m
JOIN (SELECT managerId FROM Employee WHERE managerId IS NOT NULL GROUP BY managerId HAVING COUNT(*) >= 2) r
  ON r.managerId = m.id;` },
}),
q('sql-month-over-month', 'Month-over-Month Growth', 'Medium', 'Window Functions', {
  description: `<pre>Revenue(month 'YYYY-MM', amount)</pre>Return <code>month</code>, <code>amount</code> and <code>growth_pct</code> = percentage change from the previous month (NULL for the first), rounded to 1 decimal, ordered by month.`,
  hints: ['LAG(amount) OVER (ORDER BY month) is the previous month.', 'Use 100.0 to stay in floating point.'],
  approach: `<code>ROUND(100.0 * (amount - LAG(amount) OVER w) / LAG(amount) OVER w, 1)</code> — arithmetic with NULL stays NULL for the first row.`,
  columns: ['month', 'amount', 'growth_pct'], ordered: true,
  tests: [
    { name: 'growth and decline', setup: `CREATE TABLE Revenue (month TEXT, amount INTEGER); INSERT INTO Revenue VALUES ('2024-02',150),('2024-01',100),('2024-03',120);`,
      rows: [['2024-01', 100, null], ['2024-02', 150, 50.0], ['2024-03', 120, -20.0]] },
  ],
  solutions: { sql: `SELECT month, amount,
       ROUND(100.0 * (amount - LAG(amount) OVER (ORDER BY month)) / LAG(amount) OVER (ORDER BY month), 1) AS growth_pct
FROM Revenue
ORDER BY month;` },
}),
);
})();
