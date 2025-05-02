import { Task_Read_Sub, User_Read_All } from "@/data/getdata";
import { Logout, Close } from "@/app/(task)/task/[id]/logout";
import Link from "next/link";
import { formatDateToDDMMYYYY, getFtoF } from "@/function";


export default async function Client({ id, user }) {
    let data = await Task_Read_Sub(id)
    let users = await User_Read_All()

    return (
        <div
            style={{
                position: "fixed",
                maxWidth: "100%",
                height: "100%",
                width: 500,
                top: "50%",
                left: "50%",
                transform: "translate(-50%,-50%)",
                overflow: "hidden",
                overflowY: "auto",
            }}
        >
            <div
                style={{
                    minHeight: "100%",
                    height: "max-content",
                    display: "flex",
                    padding: "32px 0",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    background: "white",
                    boxShadow: "rgba(16, 8, 8, 0.1) 0px 2px 2px 0px",
                    width: "100%",
                }}
            >
                <div className="text_4_m" style={{ marginBottom: 16 }}>
                    Bạn đang đăng nhập với tên <strong>{user?.user?.Name || "Chưa đăng nhập"}</strong>{" "}
                    <Logout />
                </div>
                <div
                    style={{
                        borderTop: "thin solid #c6c6c6",
                        width: "80%",
                        margin: "16px auto",
                        textAlign: "center",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        padding: "16px 0",
                    }}
                >
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Dự án
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.project.name}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Tên công việc
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.name}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Chi tiết công việc
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.detail}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Loại công việc
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.taskCategory.name}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Thời gian làm
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {formatDateToDDMMYYYY(data.startDate)} -  {formatDateToDDMMYYYY(data.endDate)}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Người thực hiện
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.doer.name}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Trạng thái hoàn thành
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {data.done ? 'Hoàn thành' : 'Chưa hoàn thành'}
                        </p>
                    </div>
                    <div>
                        <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                            Trạng thái duyệt
                        </p>
                        <p className="text_3_m" style={{ textAlign: "center" }}>
                            {!data.checkdone.length ? 'Chưa duyệt' : data.checkdone[data.checkdone.length - 1].status ? 'Đã duyệt' : 'Chưa duyệt'}
                        </p>
                    </div>
                    {data.checkdone.length && data.checkdone[data.checkdone.length - 1].status &&
                        <div>
                            <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
                                Người duyệt
                            </p>
                            <p className="text_3_m" style={{ textAlign: "center" }}>
                                {getFtoF(data.checkdone[data.checkdone.length - 1].checkBy, users, '_id')[0].Name}
                            </p>
                        </div>}
                </div>
                <div
                    style={{
                        borderTop: "thin solid #c6c6c6",
                        width: "80%",
                        margin: "16px auto 0 auto",
                        textAlign: "center",
                        display: "flex",
                        justifyContent: "center",
                        gap: 12,
                        paddingTop: 16,
                    }}
                >
                    <Close />
                    <Link href={"/"}>
                        <div
                            style={{
                                padding: "8px 12px",
                                borderRadius: 3,
                                background: "var(--main)",
                                color: "white",
                                cursor: "pointer",
                            }}
                        >
                            Đi tới trang chính
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    )
}