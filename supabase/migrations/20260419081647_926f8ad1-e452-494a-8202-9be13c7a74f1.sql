-- ============================================================
-- 1. UNIFIED NOTIFICATIONS LOG
-- ============================================================
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid,
  recipient_role text NOT NULL, -- 'admin' | 'vendor' | 'rider' | 'worker' | 'customer'
  recipient_phone text,
  title text NOT NULL,
  body text NOT NULL,
  category text NOT NULL DEFAULT 'order', -- 'order' | 'home_service' | 'system' | 'reminder'
  event_type text NOT NULL, -- 'placed' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'reminder' | 'manual'
  priority text NOT NULL DEFAULT 'normal', -- 'low' | 'normal' | 'high' | 'urgent'
  related_order_id uuid,
  related_request_id uuid,
  deep_link text,
  channels_attempted text[] DEFAULT ARRAY['in_app']::text[],
  push_status text DEFAULT 'pending', -- 'pending' | 'sent' | 'failed' | 'skipped'
  sms_status text DEFAULT 'skipped',
  sms_fallback_used boolean DEFAULT false,
  is_read boolean DEFAULT false,
  read_at timestamptz,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_role ON public.notifications(recipient_role, created_at DESC);
CREATE INDEX idx_notifications_order ON public.notifications(related_order_id);
CREATE INDEX idx_notifications_request ON public.notifications(related_request_id);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage all notifications log"
  ON public.notifications FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users view their notifications"
  ON public.notifications FOR SELECT
  USING (recipient_user_id = auth.uid());

CREATE POLICY "Users mark their notifications read"
  ON public.notifications FOR UPDATE
  USING (recipient_user_id = auth.uid());

CREATE POLICY "System inserts notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- ============================================================
-- 2. PUSH SUBSCRIPTIONS (Web Push)
-- ============================================================
CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz
);

CREATE INDEX idx_push_subs_user ON public.push_subscriptions(user_id, is_active);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own push subs"
  ON public.push_subscriptions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all push subs"
  ON public.push_subscriptions FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ============================================================
-- 3. NOTIFICATION SETTINGS (per user mute / channel prefs)
-- ============================================================
CREATE TABLE public.notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  push_enabled boolean DEFAULT true,
  sms_enabled boolean DEFAULT true,
  in_app_enabled boolean DEFAULT true,
  muted_until timestamptz,
  sound_priority text DEFAULT 'normal',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own settings"
  ON public.notification_settings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all settings"
  ON public.notification_settings FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ============================================================
-- 4. SCHEDULED REMINDERS
-- ============================================================
CREATE TABLE public.notification_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reminder_type text NOT NULL, -- 'vendor_accept' | 'in_progress_check' | 'rider_pickup'
  related_order_id uuid,
  related_request_id uuid,
  recipient_user_id uuid,
  recipient_role text NOT NULL,
  scheduled_for timestamptz NOT NULL,
  attempts_made integer DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 3,
  interval_minutes integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'pending', -- 'pending' | 'sent' | 'cancelled' | 'completed'
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_reminders_due ON public.notification_reminders(status, scheduled_for) WHERE status = 'pending';
CREATE INDEX idx_reminders_order ON public.notification_reminders(related_order_id);
CREATE INDEX idx_reminders_request ON public.notification_reminders(related_request_id);

ALTER TABLE public.notification_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage reminders"
  ON public.notification_reminders FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System inserts reminders"
  ON public.notification_reminders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "System updates reminders"
  ON public.notification_reminders FOR UPDATE
  USING (true);

-- ============================================================
-- 5. ADMIN-CONFIGURABLE INTERVAL CONFIG
-- ============================================================
CREATE TABLE public.notification_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reminder_type text NOT NULL UNIQUE,
  interval_minutes integer NOT NULL DEFAULT 5,
  max_attempts integer NOT NULL DEFAULT 3,
  is_enabled boolean DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read config"
  ON public.notification_config FOR SELECT
  USING (true);

CREATE POLICY "Admins manage config"
  ON public.notification_config FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.notification_config (reminder_type, interval_minutes, max_attempts) VALUES
  ('vendor_accept', 5, 3),
  ('in_progress_check', 15, 2),
  ('rider_pickup', 5, 3);

-- ============================================================
-- 6. HELPER: enqueue a notification + reminder
-- ============================================================
CREATE OR REPLACE FUNCTION public.enqueue_notification(
  _recipient_user_id uuid,
  _recipient_role text,
  _recipient_phone text,
  _title text,
  _body text,
  _category text,
  _event_type text,
  _priority text,
  _related_order_id uuid,
  _related_request_id uuid,
  _deep_link text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _id uuid;
BEGIN
  INSERT INTO public.notifications(
    recipient_user_id, recipient_role, recipient_phone,
    title, body, category, event_type, priority,
    related_order_id, related_request_id, deep_link
  ) VALUES (
    _recipient_user_id, _recipient_role, _recipient_phone,
    _title, _body, _category, _event_type, _priority,
    _related_order_id, _related_request_id, _deep_link
  ) RETURNING id INTO _id;
  RETURN _id;
END;
$$;

-- ============================================================
-- 7. ORDER LIFECYCLE TRIGGER (marketplace orders)
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_order_lifecycle()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _vendor_user uuid;
  _cfg RECORD;
  _deep text;
BEGIN
  _deep := '/track-order?order=' || NEW.order_number;

  IF TG_OP = 'INSERT' THEN
    -- 1. Notify customer
    PERFORM enqueue_notification(NULL, 'customer', NEW.phone,
      'Order Confirmed', 'Your order ' || NEW.order_number || ' was received. We are notifying the vendor.',
      'order', 'placed', 'normal', NEW.id, NULL, _deep);

    -- 2. Notify all admins
    INSERT INTO public.notifications(recipient_user_id, recipient_role, title, body,
      category, event_type, priority, related_order_id, deep_link)
    SELECT user_id, 'admin',
      'New Order: ' || NEW.order_number,
      NEW.customer_name || ' placed a KES ' || NEW.total_amount || ' order.',
      'order', 'placed', 'high', NEW.id, _deep
    FROM public.user_roles WHERE role = 'admin';

    -- 3. Notify vendor (if assigned)
    IF NEW.vendor_id IS NOT NULL THEN
      SELECT user_id INTO _vendor_user FROM public.vendors WHERE id = NEW.vendor_id;
      IF _vendor_user IS NOT NULL THEN
        PERFORM enqueue_notification(_vendor_user, 'vendor', NULL,
          'New Job Request', 'You have a new order ' || NEW.order_number || '. Tap to accept.',
          'order', 'placed', 'high', NEW.id, NULL, '/vendor-dashboard');

        -- Schedule vendor-accept reminders
        SELECT * INTO _cfg FROM public.notification_config WHERE reminder_type = 'vendor_accept';
        IF _cfg.is_enabled THEN
          INSERT INTO public.notification_reminders(reminder_type, related_order_id,
            recipient_user_id, recipient_role, scheduled_for, max_attempts, interval_minutes)
          VALUES('vendor_accept', NEW.id, _vendor_user, 'vendor',
            now() + (_cfg.interval_minutes || ' minutes')::interval,
            _cfg.max_attempts, _cfg.interval_minutes);
        END IF;
      END IF;
    END IF;

  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    -- Cancel pending vendor-accept reminders once status moves past pending
    IF NEW.status <> 'pending' THEN
      UPDATE public.notification_reminders
        SET status = 'cancelled', updated_at = now()
        WHERE related_order_id = NEW.id AND status = 'pending' AND reminder_type = 'vendor_accept';
    END IF;

    IF NEW.status = 'accepted' OR NEW.status = 'confirmed' THEN
      PERFORM enqueue_notification(NULL, 'customer', NEW.phone,
        'Order Accepted', 'Vendor accepted order ' || NEW.order_number || '.',
        'order', 'accepted', 'normal', NEW.id, NULL, _deep);
      INSERT INTO public.notifications(recipient_user_id, recipient_role, title, body,
        category, event_type, priority, related_order_id, deep_link)
      SELECT user_id, 'admin', 'Order Accepted', 'Order ' || NEW.order_number || ' accepted by vendor.',
        'order', 'accepted', 'normal', NEW.id, _deep
      FROM public.user_roles WHERE role = 'admin';

    ELSIF NEW.status IN ('preparing','in_progress','out_for_delivery') THEN
      PERFORM enqueue_notification(NULL, 'customer', NEW.phone,
        'Order In Progress', 'Your order ' || NEW.order_number || ' is being prepared.',
        'order', 'in_progress', 'normal', NEW.id, NULL, _deep);

    ELSIF NEW.status = 'delivered' OR NEW.status = 'completed' THEN
      PERFORM enqueue_notification(NULL, 'customer', NEW.phone,
        'Order Delivered', 'Your order ' || NEW.order_number || ' is complete. Please rate!',
        'order', 'completed', 'normal', NEW.id, NULL, _deep);
      INSERT INTO public.notifications(recipient_user_id, recipient_role, title, body,
        category, event_type, priority, related_order_id, deep_link)
      SELECT user_id, 'admin', 'Order Completed', 'Order ' || NEW.order_number || ' delivered.',
        'order', 'completed', 'normal', NEW.id, _deep
      FROM public.user_roles WHERE role = 'admin';

    ELSIF NEW.status = 'cancelled' THEN
      PERFORM enqueue_notification(NULL, 'customer', NEW.phone,
        'Order Cancelled', 'Your order ' || NEW.order_number || ' was cancelled.',
        'order', 'cancelled', 'high', NEW.id, NULL, _deep);
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_order_lifecycle_notify
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.notify_order_lifecycle();

-- ============================================================
-- 8. HOME SERVICE LIFECYCLE TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_home_service_lifecycle()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _worker_user uuid;
  _cfg RECORD;
  _deep text;
BEGIN
  _deep := '/home-service/my-jobs';

  IF TG_OP = 'INSERT' THEN
    PERFORM enqueue_notification(NEW.client_user_id, 'customer', NEW.client_phone,
      'Service Request Received', 'Request ' || NEW.request_number || ' submitted. Finding a worker...',
      'home_service', 'placed', 'normal', NULL, NEW.id, _deep);

    INSERT INTO public.notifications(recipient_user_id, recipient_role, title, body,
      category, event_type, priority, related_request_id, deep_link)
    SELECT user_id, 'admin',
      'New Home Service: ' || NEW.request_number,
      NEW.client_name || ' requested ' || NEW.service_type || ' at ' || NEW.location,
      'home_service', 'placed', 'high', NEW.id, _deep
    FROM public.user_roles WHERE role = 'admin';

  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.worker_id IS NULL AND NEW.worker_id IS NOT NULL THEN
      SELECT user_id INTO _worker_user FROM public.home_workers WHERE id = NEW.worker_id;
      PERFORM enqueue_notification(NEW.client_user_id, 'customer', NEW.client_phone,
        'Worker Assigned', 'A worker accepted your request ' || NEW.request_number || '.',
        'home_service', 'accepted', 'normal', NULL, NEW.id, _deep);

      SELECT * INTO _cfg FROM public.notification_config WHERE reminder_type = 'in_progress_check';
      IF _cfg.is_enabled AND _worker_user IS NOT NULL THEN
        INSERT INTO public.notification_reminders(reminder_type, related_request_id,
          recipient_user_id, recipient_role, scheduled_for, max_attempts, interval_minutes)
        VALUES('in_progress_check', NEW.id, _worker_user, 'worker',
          now() + (_cfg.interval_minutes || ' minutes')::interval,
          _cfg.max_attempts, _cfg.interval_minutes);
      END IF;
    END IF;

    IF OLD.status IS DISTINCT FROM NEW.status THEN
      IF NEW.status = 'in_progress' THEN
        PERFORM enqueue_notification(NEW.client_user_id, 'customer', NEW.client_phone,
          'Service Started', 'Work on ' || NEW.request_number || ' has started.',
          'home_service', 'in_progress', 'normal', NULL, NEW.id, _deep);
      ELSIF NEW.status = 'completed' THEN
        UPDATE public.notification_reminders SET status='completed'
          WHERE related_request_id = NEW.id AND status='pending';
        PERFORM enqueue_notification(NEW.client_user_id, 'customer', NEW.client_phone,
          'Service Completed', 'Job ' || NEW.request_number || ' is complete. Please pay & rate.',
          'home_service', 'completed', 'high', NULL, NEW.id, _deep);
      ELSIF NEW.status = 'cancelled' THEN
        UPDATE public.notification_reminders SET status='cancelled'
          WHERE related_request_id = NEW.id AND status='pending';
        PERFORM enqueue_notification(NEW.client_user_id, 'customer', NEW.client_phone,
          'Service Cancelled', 'Request ' || NEW.request_number || ' was cancelled.',
          'home_service', 'cancelled', 'high', NULL, NEW.id, _deep);
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_home_service_lifecycle_notify
  AFTER INSERT OR UPDATE ON public.home_service_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_home_service_lifecycle();