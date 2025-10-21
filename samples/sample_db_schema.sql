-- Legacy HR Database Schema
-- Sample schema for employee and department management

CREATE TABLE employees (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  department VARCHAR(50),
  manager VARCHAR(100),
  status VARCHAR(20) DEFAULT 'active',
  hire_date DATE,
  salary DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE departments (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  manager VARCHAR(100),
  employee_count INT DEFAULT 0,
  budget DECIMAL(12, 2),
  location VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE access_requests (
  id VARCHAR(50) PRIMARY KEY,
  employee_id VARCHAR(50),
  resource VARCHAR(200),
  request_type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Sample data
INSERT INTO employees (id, name, email, department, manager, status) VALUES
('123', 'John Doe', 'john.doe@company.com', 'Engineering', 'Jane Smith', 'active'),
('124', 'Alice Johnson', 'alice.j@company.com', 'HR', 'Bob Brown', 'active'),
('125', 'Bob Wilson', 'bob.w@company.com', 'Sales', 'Carol White', 'active');

INSERT INTO departments (id, name, manager, employee_count) VALUES
('1', 'Engineering', 'Jane Smith', 50),
('2', 'HR', 'Bob Brown', 10),
('3', 'Sales', 'Carol White', 30);
