import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { QueryTodoDto } from './dto/query-todo.dto';
import { BulkActionDto } from './dto/bulk-action.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Todos')
@ApiBearerAuth('JWT-auth')
@Controller('todos')
export class TodosController {
  constructor(private todosService: TodosService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new todo' })
  async create(@CurrentUser() user: any, @Body() dto: CreateTodoDto) {
    return this.todosService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all todos with pagination, search, filtering, sorting' })
  async findAll(@CurrentUser() user: any, @Query() query: QueryTodoDto) {
    return this.todosService.findAll(user.id, query);
  }

  @Get('deleted')
  @ApiOperation({ summary: 'Get soft-deleted todos' })
  async getDeleted(@CurrentUser() user: any) {
    return this.todosService.getDeleted(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get todo by ID' })
  async findById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.todosService.findById(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update todo' })
  async update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateTodoDto) {
    return this.todosService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete todo' })
  async remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.todosService.remove(user.id, id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore soft-deleted todo' })
  async restore(@CurrentUser() user: any, @Param('id') id: string) {
    return this.todosService.restore(user.id, id);
  }

  @Post('bulk/action')
  @ApiOperation({ summary: 'Bulk update todos (complete, priority)' })
  async bulkAction(@CurrentUser() user: any, @Body() dto: BulkActionDto) {
    return this.todosService.bulkAction(user.id, dto);
  }

  @Post('bulk/delete')
  @ApiOperation({ summary: 'Bulk soft delete todos' })
  async bulkDelete(@CurrentUser() user: any, @Body() ids: string[]) {
    return this.todosService.bulkDelete(user.id, ids);
  }
}
