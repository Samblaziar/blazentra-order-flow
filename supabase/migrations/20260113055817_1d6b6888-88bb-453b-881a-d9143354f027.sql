-- Create admin_notifications table for incoming order notifications
CREATE TABLE public.admin_notifications (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    type TEXT NOT NULL DEFAULT 'order', -- order, vendor, rider, system
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    order_id UUID REFERENCES public.orders(id),
    vendor_id UUID REFERENCES public.vendors(id),
    rider_id UUID REFERENCES public.vendors(id),
    is_read BOOLEAN NOT NULL DEFAULT false,
    priority TEXT DEFAULT 'normal', -- low, normal, high, urgent
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- Admins can see all notifications
CREATE POLICY "Admins can view all notifications"
ON public.admin_notifications FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_roles.user_id = auth.uid()
        AND user_roles.role = 'admin'
    )
);

-- Admins can update notifications (mark as read)
CREATE POLICY "Admins can update notifications"
ON public.admin_notifications FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_roles.user_id = auth.uid()
        AND user_roles.role = 'admin'
    )
);

-- System can insert notifications (for triggers)
CREATE POLICY "System can insert notifications"
ON public.admin_notifications FOR INSERT
WITH CHECK (true);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_notifications;

-- Create function to notify admin on new orders
CREATE OR REPLACE FUNCTION public.notify_admin_on_new_order()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.admin_notifications (
        type,
        title,
        message,
        order_id,
        priority
    ) VALUES (
        'order',
        'New Order Received',
        'Order ' || NEW.order_number || ' from ' || NEW.customer_name || ' - KES ' || NEW.total_amount,
        NEW.id,
        'high'
    );
    RETURN NEW;
END;
$$;

-- Create trigger for new orders
CREATE TRIGGER trigger_notify_admin_on_new_order
    AFTER INSERT ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_admin_on_new_order();

-- Create function to notify admin on new vendor/rider registration
CREATE OR REPLACE FUNCTION public.notify_admin_on_new_vendor()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.is_rider = true THEN
        INSERT INTO public.admin_notifications (
            type,
            title,
            message,
            rider_id,
            priority
        ) VALUES (
            'rider',
            'New Rider Registration',
            NEW.business_name || ' has registered as a rider. Awaiting approval.',
            NEW.id,
            'normal'
        );
    ELSE
        INSERT INTO public.admin_notifications (
            type,
            title,
            message,
            vendor_id,
            priority
        ) VALUES (
            'vendor',
            'New Vendor Registration',
            NEW.business_name || ' has registered as a vendor. Awaiting approval.',
            NEW.id,
            'normal'
        );
    END IF;
    RETURN NEW;
END;
$$;

-- Create trigger for new vendor/rider registrations
CREATE TRIGGER trigger_notify_admin_on_new_vendor
    AFTER INSERT ON public.vendors
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_admin_on_new_vendor();