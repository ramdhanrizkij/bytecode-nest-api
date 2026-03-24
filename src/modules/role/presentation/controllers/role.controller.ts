import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../../../common/decorators/permissions.decorator';
import { Roles } from '../../../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../auth/presentation/guards/jwt-auth.guard';
import { AssignUserRolesDto } from '../../application/dto/assign-user-roles.dto';
import { CreateRoleDto } from '../../application/dto/create-role.dto';
import { ListRolesDto } from '../../application/dto/list-roles.dto';
import { UpdateRoleDto } from '../../application/dto/update-role.dto';
import { AssignRolesToUserUseCase } from '../../application/use-cases/assign-roles-to-user.use-case';
import { CreateRoleUseCase } from '../../application/use-cases/create-role.use-case';
import { DeleteRoleUseCase } from '../../application/use-cases/delete-role.use-case';
import { ListRolesUseCase } from '../../application/use-cases/list-roles.use-case';
import { RemoveRoleFromUserUseCase } from '../../application/use-cases/remove-role-from-user.use-case';
import { UpdateRoleUseCase } from '../../application/use-cases/update-role.use-case';
import { RbacGuard } from '../../../../rbac/guards/rbac.guard';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Roles('admin')
@Controller('roles')
export class RoleController {
  constructor(
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
    private readonly listRolesUseCase: ListRolesUseCase,
    private readonly assignRolesToUserUseCase: AssignRolesToUserUseCase,
    private readonly removeRoleFromUserUseCase: RemoveRoleFromUserUseCase,
  ) {}

  @Post()
  @Permissions('role:create')
  @ApiOperation({ summary: 'Create a new role' })
  async create(@Body() dto: CreateRoleDto) {
    return {
      message: 'Role created successfully',
      data: await this.createRoleUseCase.execute(dto),
    };
  }

  @Get()
  @Permissions('role:read')
  @ApiOperation({ summary: 'List roles with pagination' })
  async list(@Query() dto: ListRolesDto) {
    const result = await this.listRolesUseCase.execute(dto);

    return {
      message: 'Roles fetched successfully',
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
      },
    };
  }

  @Patch(':id')
  @Permissions('role:update')
  @ApiOperation({ summary: 'Update an existing role' })
  async update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return {
      message: 'Role updated successfully',
      data: await this.updateRoleUseCase.execute(id, dto),
    };
  }

  @Delete(':id')
  @Permissions('role:delete')
  @ApiOperation({ summary: 'Delete a role' })
  async delete(@Param('id') id: string) {
    await this.deleteRoleUseCase.execute(id);

    return {
      message: 'Role deleted successfully',
      data: null,
    };
  }

  @Post('users/:userId/assign')
  @Permissions('role:assign')
  @ApiOperation({ summary: 'Assign roles to a user' })
  async assignToUser(
    @Param('userId') userId: string,
    @Body() dto: AssignUserRolesDto,
  ) {
    await this.assignRolesToUserUseCase.execute(userId, dto);

    return {
      message: 'Roles assigned successfully',
      data: null,
    };
  }

  @Post('users/:userId/remove')
  @Permissions('role:assign')
  @ApiOperation({ summary: 'Remove roles from a user' })
  async removeFromUser(
    @Param('userId') userId: string,
    @Body() dto: AssignUserRolesDto,
  ) {
    await this.removeRoleFromUserUseCase.execute(userId, dto);

    return {
      message: 'Roles removed successfully',
      data: null,
    };
  }
}
