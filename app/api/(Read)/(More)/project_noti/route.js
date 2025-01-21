import connectDB from '@/data/connectDB';
import PostProject from '@/data/models/postProject';
import PostTasks from '@/data/models/postTask';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await connectDB();

    // 1) Lấy tất cả Project có noti.b = 2 hoặc 3
    const projects = await PostProject.find(
      { 'noti.b': { $in: ['2', '3'] } },
      { _id: 1, noti: 1, name: 1 }
    );

    if (!projects || projects.length === 0) {
      return NextResponse.json(
        {
          air: 2,
          mes: 'Không có dự án nào phù hợp để thông báo!',
          data: []
        },
        { status: 200 }
      );
    }

    // Xác định 'đầu ngày hôm nay' (00:00)
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // Xác định 'đầu ngày hôm qua' (00:00)
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    const result = [];

    // 2) Duyệt từng dự án
    for (const project of projects) {
      const projectId = project._id;

      // ----------------------------------------
      // Xác định điều kiện subTask dựa trên noti.b
      // ----------------------------------------
      let conditionSubtask;
      if (project.noti.b === '2') {
        // Ví dụ: subTask chưa hoàn thành, có endDate trong khoảng [hôm qua 00:00, hôm nay 00:00)
        conditionSubtask = (sub) =>
          sub.done === false &&
          new Date(sub.endDate) >= startOfYesterday &&
          new Date(sub.endDate) < startOfToday;
      } else if (project.noti.b === '3') {
        // Ví dụ: subTask chưa hoàn thành, chưa checkdone, trong khoảng [hôm qua 00:00, hôm nay 00:00)
        conditionSubtask = (sub) =>
          sub.done === false &&
          sub.checkdone === false &&
          new Date(sub.endDate) >= startOfYesterday &&
          new Date(sub.endDate) < startOfToday;
      } else {
        // Nếu không phải 2 hoặc 3 thì bỏ qua
        continue;
      }

      // 3) Tìm tất cả Task của project
      const tasks = await PostTasks.find({ project: projectId });

      // 4) Gom tất cả subTask của project thỏa điều kiện vào 1 mảng
      const overdueSubtasks = [];
      tasks.forEach((task) => {
        // Lọc subTask bị trễ trong ngày hôm qua
        const filteredSubs = task.subTask.filter(conditionSubtask);
        // Gom vào mảng chung
        overdueSubtasks.push(...filteredSubs);
      });

      // 5) Nếu có subTask thỏa điều kiện
      if (overdueSubtasks.length > 0) {
        // Lấy danh sách tên subTask
        const subTaskNames = overdueSubtasks.map((sub) => ({ name: sub.name, doer: sub.doer.name }));
        let mes = `[📌 BÁO CÁO CÔNG VIỆC TRỄ HẠN 📌]
• Dự án: ${project.name}
• Tổng công việc bị trễ: ${overdueSubtasks.length}
• Danh sách công việc bị trễ: 
${subTaskNames.map(t => (
          `+ ${t.name} (${t.doer})\n`
        ))
          }
`;
        console.log(project.noti.id);

        await fetch(
          `https://script.google.com/macros/s/AKfycbzfF7flZWsBTPNcWEQHqcWfN2Tj3ITImiFpgD-e0PtPBWILuQWCMmyZ9R5uxK8N0lc8/exec?&mes=${encodeURIComponent(
            mes
          )}&group=${project.noti.id}`
        );
        result.push({
          projectId: projectId,
          noti: project.noti,
          name: project.name,          
          totalOverdue: overdueSubtasks.length, 
          overdueNames: subTaskNames           
        });
      }
    }

    // 6) Nếu không có subTask nào trễ hạn hôm qua
    if (result.length === 0) {
      return NextResponse.json(
        {
          air: 2,
          mes: 'Không có công việc (subTask) nào hết hạn hôm qua!',
          data: []
        },
        { status: 200 }
      );
    }

    // 7) Trả kết quả cuối cùng
    return NextResponse.json(
      {
        air: 2,
        mes: 'Lấy dữ liệu thành công!',
        data: result
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: 500 }
    );
  }
}
