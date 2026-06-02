import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Priority } from '@prisma/client';
import { PrismaService } from '../../config/database/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { QueryTodoDto } from './dto/query-todo.dto';
import { BulkActionDto } from './dto/bulk-action.dto';
import { calculatePaginationMeta } from '../../common/utils/pagination';

@Injectable()
export class TodosService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateTodoDto) {
    const todo = await this.prisma.todo.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority || Priority.MEDIUM,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        categoryId: dto.categoryId,
        userId,
      },
      include: { category: true },
    });

    return todo;
  }

  async findAll(userId: string, query: QueryTodoDto) {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', priority, completed, categoryId, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.TodoWhereInput = {
      userId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (priority) where.priority = priority;
    if (completed !== undefined) where.completed = completed;
    if (categoryId) where.categoryId = categoryId;
    if (startDate || endDate) {
      where.dueDate = {};
      if (startDate) where.dueDate.gte = new Date(startDate);
      if (endDate) where.dueDate.lte = new Date(endDate);
    }

    const orderBy: Prisma.TodoOrderByWithRelationInput = {};
    if (sortBy === 'priority') {
      orderBy.priority = sortOrder;
    } else if (sortBy === 'dueDate') {
      orderBy.dueDate = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    const [todos, total] = await Promise.all([
      this.prisma.todo.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: { category: { select: { id: true, name: true, color: true } } },
      }),
      this.prisma.todo.count({ where }),
    ]);

    return calculatePaginationMeta(todos, total, { page, limit });
  }

  async findById(userId: string, id: string) {
    const todo = await this.prisma.todo.findFirst({
      where: { id, userId, deletedAt: null },
      include: { category: { select: { id: true, name: true, color: true } } },
    });

    if (!todo) {
      throw new NotFoundException('Todo not found');
    }

    return todo;
  }

  async update(userId: string, id: string, dto: UpdateTodoDto) {
    await this.findById(userId, id);

    const data: any = { ...dto };
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);

    return this.prisma.todo.update({
      where: { id },
      data,
      include: { category: { select: { id: true, name: true, color: true } } },
    });
  }

  async remove(userId: string, id: string) {
    await this.findById(userId, id);

    await this.prisma.todo.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return { message: 'Todo deleted successfully' };
  }

  async restore(userId: string, id: string) {
    const todo = await this.prisma.todo.findFirst({
      where: { id, userId, deletedAt: { not: null } },
    });

    if (!todo) {
      throw new NotFoundException('Deleted todo not found');
    }

    return this.prisma.todo.update({
      where: { id },
      data: { deletedAt: null },
      include: { category: { select: { id: true, name: true, color: true } } },
    });
  }

  async bulkAction(userId: string, dto: BulkActionDto) {
    const data: any = {};
    if (dto.completed !== undefined) data.completed = dto.completed;
    if (dto.priority) data.priority = dto.priority;

    await this.prisma.todo.updateMany({
      where: { id: { in: dto.ids }, userId, deletedAt: null },
      data,
    });

    return { message: `Updated ${dto.ids.length} todos successfully` };
  }

  async bulkDelete(userId: string, ids: string[]) {
    await this.prisma.todo.updateMany({
      where: { id: { in: ids }, userId, deletedAt: null },
      data: { deletedAt: new Date() },
    });

    return { message: `Deleted ${ids.length} todos successfully` };
  }

  async getDeleted(userId: string) {
    return this.prisma.todo.findMany({
      where: { userId, deletedAt: { not: null } },
      include: { category: { select: { id: true, name: true, color: true } } },
      orderBy: { deletedAt: 'desc' },
    });
  }
}
