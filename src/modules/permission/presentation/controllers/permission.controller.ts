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
import { AssignRolePermissionsDto } from '../../application/dto/assign-role-permissions.dto';
import { CreatePermissionDto } from '../../application/dto/create-permission.dto';
import { ListPermissionsDto } from '../../application/dto/list-permissions.dto';
import { UpdatePermissionDto } from '../../application/dto/update-permission.dto';
import { AssignPermissionToRoleUseCase } from '../../application/use-cases/assign-permission-to-role.use-case';
import { CreatePermissionUseCase } from '../../application/use-cases/create-permission.use-case';
import { DeletePermissionUseCase } from '../../application/use-cases/delete-permission.use-case';
import { ListPermissionsUseCase } from '../../application/use-cases/list-permissions.use-case';
import { RemovePermissionFromRoleUseCase } from '../../application/use-cases/remove-permission-from-role.use-case';
import { UpdatePermissionUseCase } from '../../application/use-cases/update-permission.use-case';
import { RbacGuard } from '../../../../rbac/guards/rbac.guard';

@ApiTags('Permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Roles('admin')
@Controller('permissions')
export class PermissionController {
  constructor(
    private readonly createPermissionUseCase: CreatePermissionUseCase,
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
    private readonly listPermissionsUseCase: ListPermissionsUseCase,
    private readonly assignPermissionToRoleUseCase: AssignPermissionToRoleUseCase,
    private readonly removePermissionFromRoleUseCase: RemovePermissionFromRoleUseCase,
  ) {}

  @Post()
  @Permissions('permission:create')
  @ApiOperation({ summary: 'Create a new permission' })
  async create(@Body() dto: CreatePermissionDto) {
    return {
      message: 'Permission created successfully',
      data: await this.createPermissionUseCase.execute(dto),
    };
  }

  @Get()
  @Permissions('permission:read')
  @ApiOperation({ summary: 'List permissions with pagination' })
  async list(@Query() dto: ListPermissionsDto) {
    const result = await this.listPermissionsUseCase.execute(dto);

    return {
      message: 'Permissions fetched successfully',
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
      },
    };
  }

  @Patch(':id')
  @Permissions('permission:update')
  @ApiOperation({ summary: 'Update an existing permission' })
  async update(@Param('id') id: string, @Body() dto: UpdatePermissionDto) {
    return {
      message: 'Permission updated successfully',
      data: await this.updatePermissionUseCase.execute(id, dto),
    };
  }

  @Delete(':id')
  @Permissions('permission:delete')
  @ApiOperation({ summary: 'Delete a permission' })
  async delete(@Param('id') id: string) {
    await this.deletePermissionUseCase.execute(id);

    return {
      message: 'Permission deleted successfully',
      data: null,
    };
  }

  @Post('roles/:roleId/assign')
  @Permissions('permission:assign')
  @ApiOperation({ summary: 'Assign permissions to a role' })
  async assignToRole(
    @Param('roleId') roleId: string,
    @Body() dto: AssignRolePermissionsDto,
  ) {
    await this.assignPermissionToRoleUseCase.execute(roleId, dto);

    return {
      message: 'Permissions assigned successfully',
      data: null,
    };
  }

  @Post('roles/:roleId/remove')
  @Permissions('permission:assign')
  @ApiOperation({ summary: 'Remove permissions from a role' })
  async removeFromRole(
    @Param('roleId') roleId: string,
    @Body() dto: AssignRolePermissionsDto,
  ) {
    await this.removePermissionFromRoleUseCase.execute(roleId, dto);

    return {
      message: 'Permissions removed successfully',
      data: null,
    };
  }
}
