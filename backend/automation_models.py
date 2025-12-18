from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime, timezone
import uuid


# ===== SCRAPING & TARGETING =====

class ScrapingQuery(BaseModel):
    query_type: str  # relevant, users_tagged, users_liked, users_commented, followers, following, etc.
    query_value: str
    active: bool = True


class ScrapingConfig(BaseModel):
    queries: List[ScrapingQuery] = []
    scrape_limit_per_run: int = 50
    scrape_only_top_results: bool = False
    scrape_photos: bool = True
    scrape_videos: bool = True
    ignore_private_users: bool = True
    ignore_no_profile_pic: bool = True
    blacklisted_words: List[str] = []
    whitelisted_words: List[str] = []
    save_media_to_disk: bool = False
    save_comments: bool = False
    target_female: bool = False
    target_male: bool = False
    min_followers: Optional[int] = None
    max_followers: Optional[int] = None
    min_following: Optional[int] = None
    max_following: Optional[int] = None
    min_posts: Optional[int] = None
    max_posts: Optional[int] = None
    active_in_last_days: Optional[int] = None


# ===== FOLLOW CONFIGURATION =====

class FollowConfig(BaseModel):
    enabled: bool = False
    follow_limit_per_run_min: int = 10
    follow_limit_per_run_max: int = 20
    daily_follow_limit: int = 100
    delay_min_seconds: int = 10
    delay_max_seconds: int = 30
    follower_to_following_ratio_limit: float = 0.5
    follow_users_posted_within_days: Optional[int] = 30
    follow_users_posts_min: Optional[int] = None
    follow_users_posts_max: Optional[int] = None
    follow_users_followers_min: Optional[int] = None
    follow_users_followers_max: Optional[int] = None
    follow_users_following_min: Optional[int] = None
    follow_users_following_max: Optional[int] = None
    dont_follow_if_follows_me: bool = True
    follow_each_user_once: bool = True
    mute_followed_users: bool = False


# ===== UNFOLLOW CONFIGURATION =====

class UnfollowConfig(BaseModel):
    enabled: bool = False
    unfollow_only_app_followed: bool = True
    include_existing_followings: bool = False
    follower_to_following_ratio_limit: float = 0.5
    unfollow_after_days: int = 7
    unfollow_limit_per_run_min: int = 10
    unfollow_limit_per_run_max: int = 20
    daily_unfollow_limit: int = 100
    delay_min_seconds: int = 10
    delay_max_seconds: int = 30
    following_count_min: Optional[int] = None
    following_count_max: Optional[int] = None
    unfollow_inactive_days: Optional[int] = None
    dont_unfollow_followers: bool = True
    blacklist_unfollowed: bool = True
    only_when_follow_limit_reached: bool = False


# ===== LIKE CONFIGURATION =====

class LikeConfig(BaseModel):
    enabled: bool = False
    media_scrape_per_run: int = 50
    scrape_only_top_results: bool = False
    like_limit_per_run_min: int = 10
    like_limit_per_run_max: int = 30
    daily_like_limit: int = 200
    delay_min_seconds: int = 5
    delay_max_seconds: int = 15
    like_posts_with_likes_min: Optional[int] = None
    like_posts_with_likes_max: Optional[int] = None
    like_each_post_once: bool = True
    save_media_locally: bool = False
    save_post_comments: bool = False


# ===== COMMENT CONFIGURATION =====

class CommentConfig(BaseModel):
    enabled: bool = False
    comment_limit_per_run_min: int = 3
    comment_limit_per_run_max: int = 5
    daily_comment_limit: int = 30
    delay_min_seconds: int = 20
    delay_max_seconds: int = 40
    comment_posts_with_comments_min: Optional[int] = None
    comment_posts_with_comments_max: Optional[int] = None
    one_comment_per_user: bool = True
    make_links_unique: bool = True
    comment_each_post_once: bool = True
    comments: List[str] = []


# ===== SHARE/POST CONFIGURATION =====

class ShareConfig(BaseModel):
    enabled: bool = False
    posts_per_run: int = 1
    daily_post_limit: int = 3
    delay_between_posts_seconds: int = 60
    randomize_media: bool = True
    skip_without_captions: bool = False
    post_as_feed: bool = True
    post_as_story: bool = False
    schedule_datetime: Optional[datetime] = None
    media_folder_path: str = ""
    captions: List[str] = []
    first_comment: str = ""
    location: str = ""
    tag_users: List[str] = []


# ===== DM CONFIGURATION =====

class DMConfig(BaseModel):
    enabled: bool = False
    messages_per_run: int = 5
    daily_dm_limit: int = 10
    delay_min_seconds: int = 30
    delay_max_seconds: int = 60
    pause_on_errors: bool = True
    recipient_rule: str = "scraped_users"  # scraped_users, new_followers, both, custom
    mail_scraped_only: bool = False
    mail_new_followers_only: bool = False
    messages: List[str] = []
    media_attachment_folder: str = ""
    send_once_per_user: bool = True
    skip_already_messaged: bool = True
    welcome_dm_delay_minutes: int = 30


# ===== MAIN AUTOMATION TASK (ENHANCED) =====

class AdvancedAutomationTask(BaseModel):
    model_config = {"extra": "ignore"}
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    account_ids: List[str]  # Multiple accounts
    platform: str
    task_name: str
    run_frequency: str  # hourly, daily, custom
    automation_window_start: str = "00:00"
    automation_window_end: str = "23:59"
    pause_on_errors: bool = True
    require_manual_approval: bool = False
    
    # All automation configs
    scraping_config: Optional[ScrapingConfig] = None
    follow_config: Optional[FollowConfig] = None
    unfollow_config: Optional[UnfollowConfig] = None
    like_config: Optional[LikeConfig] = None
    comment_config: Optional[CommentConfig] = None
    share_config: Optional[ShareConfig] = None
    dm_config: Optional[DMConfig] = None
    
    # Risk & stats
    risk_level: str = "low"  # low, medium, high
    estimated_daily_actions: int = 0
    
    # Status
    is_active: bool = False
    last_run: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ===== WHITELIST/BLACKLIST =====

class ListItem(BaseModel):
    model_config = {"extra": "ignore"}
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    platform: str
    list_type: str  # whitelist, blacklist
    value: str  # username or word
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ===== AUDIT LOG =====

class AuditLog(BaseModel):
    model_config = {"extra": "ignore"}
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    automation_task_id: str
    action_type: str
    details: Dict
    success: bool = True
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
