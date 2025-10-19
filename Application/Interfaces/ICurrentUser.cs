namespace Application.Interfaces
{
    public interface ICurrentUser
    {
        string GetUsername();
        string GetEmail();
    }
}
