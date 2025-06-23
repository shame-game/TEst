'use client';

import React, { useState, useMemo } from 'react';
import Pagination from '@mui/material/Pagination';
import StudentRow from '../studentItem'; // Import component con
import styles from './index.module.css'; // Import CSS Module

export default function UserList({ data }) {
    const [page, setPage] = useState(1);
    const [searchValue, setSearchValue] = useState('');
    const studentsPerPage = 8;
    console.log(data);

    // useMemo để tối ưu hiệu suất khi lọc dữ liệu
    const filteredData = useMemo(() => {
        if (!searchValue) {
            return data;
        }
        return data.filter((student) =>
            student.firstName?.toLowerCase().includes(searchValue.toLowerCase()) ||
            student.lastName?.toLowerCase().includes(searchValue.toLowerCase())
        );
    }, [data, searchValue]);

    // useMemo để tối ưu việc cắt dữ liệu cho trang hiện tại
    const currentStudents = useMemo(() => {
        const indexOfLastStudent = page * studentsPerPage;
        const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
        return filteredData.slice(indexOfFirstStudent, indexOfLastStudent);
    }, [filteredData, page, studentsPerPage]);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleSearchChange = (e) => {
        setSearchValue(e.target.value);
        setPage(1); // Reset về trang đầu tiên khi tìm kiếm
    };

    return (
        <div className={styles.userListContainer}>
            <div className={styles.actions}>
                <input
                    className='input'
                    placeholder="Tìm kiếm theo tên nhân viên"
                    value={searchValue}
                    style={{ width: 350 }}
                    onChange={handleSearchChange}
                />
            </div>

            <div className={styles.tableHeader}>
                <div className={`${styles.headerItem} ${styles.colAvatar}`}></div>
                <p className={`${styles.headerItem} ${styles.colName}`}>Họ và Tên</p>
                <p className={`${styles.headerItem} ${styles.colPhone}`}>Liên Hệ</p>
                <p className={`${styles.headerItem} ${styles.colEmail}`}>Email</p>
                <p className={`${styles.headerItem} ${styles.colPoint}`}>Điểm đánh giá công việc</p>
                <p className={`${styles.headerItem} ${styles.colRole}`}>Quyền</p>
                <p className={`${styles.headerItem} ${styles.colAction}`}>Hành Động</p>
            </div>

            {currentStudents.map((student) => (
                <StudentRow key={student._id || student.Email} data={student} />
            ))}

            {filteredData.length > studentsPerPage && (
                <div className={styles.pagination}>
                    <Pagination
                        count={Math.ceil(filteredData.length / studentsPerPage)}
                        page={page}
                        onChange={handleChangePage}
                        color="primary"
                    />
                </div>
            )}
        </div>
    );
}