import {
  Controller,
  Get,
  Put,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/roles.decorator';
import { User } from '@prisma/client';
import { QueryNotificationDto } from './dto/notification.dto';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /**
   * GET /api/notifications
   * Get user's notifications (paginated)
   */
  @Get()
  async getNotifications(
    @CurrentUser() user: User,
    @Query() query: QueryNotificationDto,
  ) {
    return this.notificationService.getNotifications(user.id, query);
  }

  /**
   * GET /api/notifications/unread-count
   * Get count of unread notifications for badge
   */
  @Get('unread-count')
  async getUnreadCount(@CurrentUser() user: User) {
    return this.notificationService.getUnreadCount(user.id);
  }

  /**
   * PUT /api/notifications/:id/read & PATCH /api/notifications/:id/read
   * Mark a single notification as read
   */
  @Put(':id/read')
  async markAsRead(
    @CurrentUser() user: User,
    @Param('id') id: string,
  ) {
    return this.notificationService.markAsRead(user.id, id);
  }

  @Patch(':id/read')
  async patchMarkAsRead(
    @CurrentUser() user: User,
    @Param('id') id: string,
  ) {
    return this.notificationService.markAsRead(user.id, id);
  }

  /**
   * PUT /api/notifications/read-all & PATCH /api/notifications/read-all
   * Mark all notifications as read
   */
  @Put('read-all')
  async markAllAsRead(@CurrentUser() user: User) {
    return this.notificationService.markAllAsRead(user.id);
  }

  @Patch('read-all')
  async patchMarkAllAsRead(@CurrentUser() user: User) {
    return this.notificationService.markAllAsRead(user.id);
  }
}
